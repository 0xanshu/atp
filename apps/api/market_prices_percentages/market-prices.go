// Package market_prices_percentages serves market pool and percentage data.
package market_prices_percentages

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"

	application "github.com/anshu/atp/apps/api"
	marketservices "github.com/anshu/atp/apps/api/internal/market_service"
	"github.com/jackc/pgx/v5/pgtype"
)

// Handler serves market data from Redis, falling back to PostgreSQL.
func Handler(app *application.App) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		markets, err := readRedis(r.Context(), app)
		if err != nil {
			log.Printf("read market data from Redis: %v", err)
			markets, err = readPostgres(r.Context(), app)
			if err != nil {
				log.Printf("read market data from PostgreSQL fallback: %v", err)
				http.Error(w, "Unable to read market data", http.StatusInternalServerError)
				return
			}
		}

		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(markets); err != nil {
			log.Printf("write market data response: %v", err)
		}
	})
}

func readRedis(ctx context.Context, app *application.App) (map[string]marketservices.Pairs, error) {
	if app == nil {
		return nil, fmt.Errorf("application is nil")
	}
	if app.Redis == nil {
		return nil, fmt.Errorf("redis client is nil")
	}
	if app.DB == nil {
		return nil, fmt.Errorf("database pool is nil")
	}

	rows, err := app.DB.Query(ctx, `SELECT pair_id FROM market_pool ORDER BY pair_id`)
	if err != nil {
		return nil, fmt.Errorf("query expected market pairs: %w", err)
	}

	pairIDs := make([]int, 0)
	for rows.Next() {
		var pairID int
		if err := rows.Scan(&pairID); err != nil {
			rows.Close()
			return nil, fmt.Errorf("scan expected market pair: %w", err)
		}
		pairIDs = append(pairIDs, pairID)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, fmt.Errorf("iterate expected market pairs: %w", err)
	}
	rows.Close()
	if len(pairIDs) == 0 {
		return nil, fmt.Errorf("no market pairs exist")
	}

	keys := make([]string, len(pairIDs))
	for i, pairID := range pairIDs {
		keys[i] = marketservices.PairKeyPrefix + strconv.Itoa(pairID)
	}
	values, err := app.Redis.MGet(ctx, keys...).Result()
	if err != nil {
		return nil, fmt.Errorf("read market pair cache: %w", err)
	}
	return decodeRedisPairs(pairIDs, values)
}

func readPostgres(ctx context.Context, app *application.App) (map[string]marketservices.Pairs, error) {
	if app == nil || app.DB == nil {
		return nil, fmt.Errorf("database pool is nil")
	}

	const query = `
		SELECT p.pair_id,
		       p.market_1_pool,
		       p.market_2_pool,
		       COALESCE(prob.m1_n1, 0),
		       COALESCE(prob.m1_n2, 0),
		       COALESCE(prob.m2_n1, 0),
		       COALESCE(prob.m2_n2, 0)
		FROM market_pool AS p
		LEFT JOIN market_prob AS prob ON prob.pair_id = p.pair_id
		ORDER BY p.pair_id
	`

	rows, err := app.DB.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query market data: %w", err)
	}
	defer rows.Close()

	markets := make(map[string]marketservices.Pairs)
	for rows.Next() {
		var (
			pairID                 int
			pool1, pool2           pgtype.Numeric
			m1n1, m1n2, m2n1, m2n2 int32
		)
		if err := rows.Scan(&pairID, &pool1, &pool2, &m1n1, &m1n2, &m2n1, &m2n2); err != nil {
			return nil, fmt.Errorf("scan market data: %w", err)
		}

		pool1String, err := decimalString(pool1)
		if err != nil {
			return nil, fmt.Errorf("format first pool for pair %d: %w", pairID, err)
		}
		pool2String, err := decimalString(pool2)
		if err != nil {
			return nil, fmt.Errorf("format second pool for pair %d: %w", pairID, err)
		}

		markets[strconv.Itoa(pairID)] = marketservices.Pairs{
			Pool: marketservices.Pool{
				Pool1: pool1String,
				Pool2: pool2String,
			},
			Percentages: marketservices.Percentages{
				M1N1: strconv.FormatInt(int64(m1n1), 10),
				M1N2: strconv.FormatInt(int64(m1n2), 10),
				M2N1: strconv.FormatInt(int64(m2n1), 10),
				M2N2: strconv.FormatInt(int64(m2n2), 10),
			},
		}
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate market data: %w", err)
	}

	return markets, nil
}

func decodeRedisPairs(pairIDs []int, values []interface{}) (map[string]marketservices.Pairs, error) {
	if len(values) != len(pairIDs) {
		return nil, fmt.Errorf("redis returned %d values for %d market pairs", len(values), len(pairIDs))
	}

	markets := make(map[string]marketservices.Pairs, len(pairIDs))
	for i, value := range values {
		raw, ok := value.(string)
		if !ok {
			return nil, fmt.Errorf("market pair %d is missing from Redis", pairIDs[i])
		}

		var pair marketservices.Pairs
		if err := json.Unmarshal([]byte(raw), &pair); err != nil {
			return nil, fmt.Errorf("decode market pair %d: %w", pairIDs[i], err)
		}
		if !completePair(pair) {
			return nil, fmt.Errorf("market pair %d has incomplete values", pairIDs[i])
		}
		markets[strconv.Itoa(pairIDs[i])] = pair
	}

	return markets, nil
}

func completePair(pair marketservices.Pairs) bool {
	return pair.Pool.Pool1 != "" && pair.Pool.Pool2 != "" &&
		pair.Percentages.M1N1 != "" && pair.Percentages.M1N2 != "" &&
		pair.Percentages.M2N1 != "" && pair.Percentages.M2N2 != ""
}

func decimalString(value pgtype.Numeric) (string, error) {
	result, err := value.Value()
	if err != nil {
		return "", err
	}
	text, ok := result.(string)
	if !ok {
		return "", fmt.Errorf("expected decimal text, got %T", result)
	}
	return text, nil
}
