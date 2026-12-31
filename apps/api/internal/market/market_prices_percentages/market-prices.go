// Package market_prices_percentages serves market pool and percentage data.
package market_prices_percentages

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"

	application "github.com/0xanshu/atp/apps/api"
	marketservices "github.com/0xanshu/atp/apps/api/internal/market/market_service"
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
	markets := make(map[string]marketservices.Pairs)
	var cursor uint64
	for {
		keys, nextCursor, err := app.Redis.Scan(
			ctx,
			cursor,
			marketservices.PairKeyPrefix+"*",
			100,
		).Result()
		if err != nil {
			return nil, fmt.Errorf("scan market pair keys: %w", err)
		}

		for _, key := range keys {
			rawPairID := strings.TrimPrefix(key, marketservices.PairKeyPrefix)
			pairID, err := strconv.Atoi(rawPairID)
			if err != nil || pairID < 1 || strconv.Itoa(pairID) != rawPairID {
				return nil, fmt.Errorf("invalid market pair key %q", key)
			}
			fields, err := app.Redis.HGetAll(ctx, key).Result()
			if err != nil {
				return nil, fmt.Errorf("read market pair %d hash: %w", pairID, err)
			}
			pair, err := marketPairFromHash(pairID, fields)
			if err != nil {
				return nil, err
			}
			markets[strconv.Itoa(pairID)] = pair
		}

		cursor = nextCursor
		if cursor == 0 {
			break
		}
	}

	if len(markets) == 0 {
		return nil, fmt.Errorf("no market data found in Redis")
	}
	return markets, nil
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

func marketPairFromHash(pairID int, fields map[string]string) (marketservices.Pairs, error) {
	pair := marketservices.Pairs{
		Pool: marketservices.Pool{
			Pool1: fields["market_1_pool"],
			Pool2: fields["market_2_pool"],
		},
		Percentages: marketservices.Percentages{
			M1N1: fields["m1_n1"],
			M1N2: fields["m1_n2"],
			M2N1: fields["m2_n1"],
			M2N2: fields["m2_n2"],
		},
	}
	if !completePair(pair) {
		return marketservices.Pairs{}, fmt.Errorf("market pair %d has incomplete values", pairID)
	}
	return pair, nil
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
