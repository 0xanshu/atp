//here if the user does get they get ONLY the redis read and if redis miss..use db backup

package market_prices_percentages

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/redis/go-redis/v9"
)

func Handler(rdb *redis.Client, db *sql.DB) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		prices, err := readData(r.Context(), rdb)
		if err != nil {
			log.Printf("read market prices from Redis: %v", err)
			prices, err = readDb(r.Context(), db)
			if err != nil {
				log.Printf("read market prices from database fallback: %v", err)
				http.Error(w, "Unable to read market prices", http.StatusInternalServerError)
				return
			}
		}

		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(prices); err != nil {
			log.Printf("write market prices response: %v", err)
		}
	})
}

func readData(ctx context.Context, rdb *redis.Client) (map[string]json.RawMessage, error) {
	if rdb == nil {
		return nil, fmt.Errorf("redis client is nil")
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
			if len(values) != len(keys) {
				return nil, fmt.Errorf("redis returned %d values for %d keys", len(values), len(keys))
			}

			for i, key := range keys {
				value, ok := values[i].(string)
				if !ok {
					return nil, fmt.Errorf("redis key %q did not return a JSON string", key)
				}
				if !json.Valid([]byte(value)) {
					return nil, fmt.Errorf("redis key %q returned invalid JSON", key)
				}

				prices[key] = json.RawMessage(value)
			}
		}

		cursor = nextCursor
		if cursor == 0 {
			return prices, nil
		}
	}

}

func readDb(ctx context.Context, db *sql.DB) (map[string]json.RawMessage, error) {
	if db == nil {
		return nil, fmt.Errorf("database client is nil")
	}
	prices := make(map[string]json.RawMessage)

	query := `
	SELECT pair_id, market_1_pool, market_2_pool
	FROM market_pool
	`

	rows, err := db.QueryContext(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query market pools: %w", err)
	}
	defer func() {
		if err := rows.Close(); err != nil {
			log.Printf("close market pool rows: %v", err)
		}
	}()

	for rows.Next() {
		var (
			key              int
			market1, market2 string
		)
		if err := rows.Scan(
			&key,
			&market1,
			&market2,
		); err != nil {
			return nil, fmt.Errorf("scan market pool: %w", err)
		}

		raw, err := marshalMarketPool(market1, market2)
		if err != nil {
			return nil, fmt.Errorf("marshal market pool %d: %w", key, err)
		}

		prices[strconv.Itoa(key)] = raw
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate market pools: %w", err)
	}

	return prices, nil
}

func marshalMarketPool(market1, market2 string) (json.RawMessage, error) {
	data := map[string]json.Number{
		"market_1_pool": json.Number(market1),
		"market_2_pool": json.Number(market2),
	}
	raw, err := json.Marshal(data)
	if err != nil {
		return nil, fmt.Errorf("encode decimal market pools: %w", err)
	}
	return raw, nil
}
