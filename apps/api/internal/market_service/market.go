// Package market_services contains market pool and percentage types and Redis helpers.
package market_services

import (
	"context"
	"fmt"
	"strconv"

	application "github.com/0xanshu/atp/apps/api"
)

const (
	// PairKeyPrefix prefixes each market pair's Redis hash key.
	PairKeyPrefix = "market:pair:"
)

// Pool stores the decimal pool values.
type Pool struct {
	Pool1 string `json:"market_1_pool"`
	Pool2 string `json:"market_2_pool"`
}

// Percentages stores the four outcomes for the two markets.
type Percentages struct {
	M1N1 string `json:"m1_n1"`
	M1N2 string `json:"m1_n2"`
	M2N1 string `json:"m2_n1"`
	M2N2 string `json:"m2_n2"`
}

// Pairs groups pool and percentage data for one pair.
type Pairs struct {
	Pool        Pool        `json:"pool"`
	Percentages Percentages `json:"percentages"`
}

// SetMarketPair stores one market pair as a Redis hash.
func SetMarketPair(ctx context.Context, app *application.App, pairID int, pair Pairs) error {
	if app == nil || app.Redis == nil {
		return fmt.Errorf("redis client is nil")
	}
	if pairID < 1 {
		return fmt.Errorf("pair ID must be positive")
	}
	if err := validatePair(pair); err != nil {
		return fmt.Errorf("market pair %d: %w", pairID, err)
	}

	key := PairKeyPrefix + strconv.Itoa(pairID)
	if err := app.Redis.Del(ctx, key).Err(); err != nil {
		return fmt.Errorf("delete market pair %d from Redis: %w", pairID, err)
	}
	if err := app.Redis.HSet(ctx, key, pairHashFields(pair)).Err(); err != nil {
		return fmt.Errorf("set market pair %d in Redis: %w", pairID, err)
	}
	return nil
}

func validatePair(pair Pairs) error {
	if pair.Pool.Pool1 == "" || pair.Pool.Pool2 == "" ||
		pair.Percentages.M1N1 == "" || pair.Percentages.M1N2 == "" ||
		pair.Percentages.M2N1 == "" || pair.Percentages.M2N2 == "" {
		return fmt.Errorf("incomplete values")
	}
	return nil
}

func pairHashFields(pair Pairs) map[string]interface{} {
	return map[string]interface{}{
		"market_1_pool": pair.Pool.Pool1,
		"market_2_pool": pair.Pool.Pool2,
		"m1_n1":         pair.Percentages.M1N1,
		"m1_n2":         pair.Percentages.M1N2,
		"m2_n1":         pair.Percentages.M2N1,
		"m2_n2":         pair.Percentages.M2N2,
	}
}
