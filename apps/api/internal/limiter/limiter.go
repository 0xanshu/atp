// Package limiter implements Redis-backed request rate limiting.
package limiter

import (
	"context"
	"errors"
	"strconv"

	"github.com/redis/go-redis/v9"
)

// TokenBucketLimiter limits requests using a Redis-backed token bucket.
type TokenBucketLimiter struct {
	Client     *redis.Client
	Capacity   int
	RefillRate float64
}

// NewRedisTokenBucket creates a Redis-backed token bucket limiter.
func NewRedisTokenBucket(client *redis.Client, capacity int, refillRate float64) *TokenBucketLimiter {
	return &TokenBucketLimiter{
		Client:     client,
		Capacity:   capacity,
		RefillRate: refillRate,
	}
}

// Reset removes the stored token bucket for a user.
func (tb *TokenBucketLimiter) Reset(ctx context.Context, user string) error {
	return tb.Client.Del(ctx, "rateLimit:"+user).Err()
}

// Allow reports whether a request is allowed and how many tokens remain.
func (tb *TokenBucketLimiter) Allow(ctx context.Context, user string) (bool, float64, error) {
	script := `
	local key = KEYS[1]

	local capacity = tonumber(ARGV[1])
	local RefillRate = tonumber(ARGV[2])
	local t = redis.call('TIME')
	local seconds = tonumber(t[1])
	local micros = tonumber(t[2])
	local now = seconds * 1000 + math.floor(micros / 1000)



	local isUserExist = redis.call("EXISTS",key)
	if isUserExist == 0 then
	   local isCreated = redis.call("HSET",key,"tokens",capacity-1 ,"lastRefillTime",now)
	    if isCreated == 0 then
	       return {0, tonumber(redis.call("HGET",key,"tokens"))}
	    end 
		redis.call("EXPIRE",key,86400)
		return {1,capacity-1}
	end

	local token = tonumber(redis.call("HGET",key,"tokens"))
	local lastRefillTime = tonumber(redis.call("HGET",key,"lastRefillTime"))

	local generatedToken = token + (((now - lastRefillTime) / 1000) * RefillRate)
	token = math.min(generatedToken,capacity)

	if token < 1 then
	  redis.call("HSET",key,"tokens",token ,"lastRefillTime",now)
	  redis.call("EXPIRE",key,86400)
	  return {0,token}
	end

	token = token -1
	redis.call("HSET",key,"tokens",token ,"lastRefillTime",now)
	redis.call("EXPIRE",key,86400)
	return {1,token}
	`
	result, err := tb.Client.Eval(
		ctx,
		script,
		[]string{"rateLimit:" + user},
		tb.Capacity,
		tb.RefillRate,
	).Result()
	if err != nil {
		return false, 0, err
	}

	vals, ok := result.([]interface{})
	if !ok || len(vals) != 2 {
		return false, 0, errors.New("unexpected result shape")
	}
	allowed, ok := vals[0].(int64)
	if !ok {
		return false, 0, errors.New("unexpected result type")
	}
	var tokensLeft float64

	switch v := vals[1].(type) {
	case int64:
		tokensLeft = float64(v)
	case float64:
		tokensLeft = v
	case string:
		parsed, err := strconv.ParseFloat(v, 64)
		if err != nil {
			return false, 0, errors.New("unexpected tokens-left value")
		}
		tokensLeft = parsed
	default:
		return false, 0, errors.New("unexpected tokens-left type")
	}

	return allowed == 1, tokensLeft, nil
}
