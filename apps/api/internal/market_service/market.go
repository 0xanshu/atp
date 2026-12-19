// Package market_services contains market pool and percentage types and Redis helpers.
package market_services

import (
	"context"
	"encoding/json"
	"fmt"
	"strconv"

	application "github.com/anshu/atp/apps/api"
)

// PairKeyPrefix namespaces market-pair keys in Redis.
const PairKeyPrefix = "market:pair:"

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

// SetMarketPair stores one market pair as a JSON value in Redis.
func SetMarketPair(ctx context.Context, app *application.App, pairID int, pair Pairs) error {
	if app == nil || app.Redis == nil {
		return fmt.Errorf("redis client is nil")
	}
	if pairID < 1 {
		return fmt.Errorf("pair ID must be positive")
	}
	if pair.Pool.Pool1 == "" || pair.Pool.Pool2 == "" ||
		pair.Percentages.M1N1 == "" || pair.Percentages.M1N2 == "" ||
		pair.Percentages.M2N1 == "" || pair.Percentages.M2N2 == "" {
		return fmt.Errorf("market pair is incomplete")
	}

	value, err := json.Marshal(pair)
	if err != nil {
		return fmt.Errorf("marshal market pair: %w", err)
	}

	key := PairKeyPrefix + strconv.Itoa(pairID)
	if err := app.Redis.Set(ctx, key, value, 0).Err(); err != nil {
		return fmt.Errorf("set market pair %d in Redis: %w", pairID, err)
	}
	return nil
}
