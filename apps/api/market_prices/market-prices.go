//here if the user does get they get ONLY the redis read and if redis miss..use db backup

package market_prices

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"

	"github.com/redis/go-redis/v9"
)

func Handler(rdb *redis.Client) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		prices, err := readPrices(r.Context(), rdb)
		if err != nil {
			log.Printf("read market prices from Redis: %v", err)
			http.Error(w, "Unable to read market prices", http.StatusInternalServerError)
			return
		}

		//res.json()
		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(prices); err != nil { //change to marshal(safer converts everything to json first) //for faster maybe can turn to pure bytes
			log.Printf("write market prices response: %v", err)
		}
	})
}

func readPrices(ctx context.Context, rdb *redis.Client) (map[string]json.RawMessage, error) {
	if rdb == nil {
		return nil, fmt.Errorf("Redis client is nil")
	}

	prices := make(map[string]json.RawMessage)
	var cursor uint64

	for {
		keys, nextCursor, err := rdb.Scan(ctx, cursor, "*", 100).Result()
		if err != nil {
			return nil, err
		}

		if len(keys) > 0 {
			values, err := rdb.JSONMGet(ctx, ".", keys...).Result()
			if err != nil {
				return nil, err
			}

			for i, key := range keys {
				value, ok := values[i].(string)
				if !ok {
					return nil, fmt.Errorf("error in value")
				}
				if !json.Valid([]byte(value)) {
					return nil, fmt.Errorf("Redis key %q returned invalid JSON", key)
				}

				prices[key] = json.RawMessage(value) //unmarshal the value which converts to prices[pair id]=price1,price2
			}
		}

		cursor = nextCursor
		if cursor == 0 {
			return prices, nil
		}
	}

}
