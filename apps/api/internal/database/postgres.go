// Package database provides database connection utilities.
package database

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// NewPostgres creates a new PostgreSQL connection pool.
func NewPostgres(databaseURL string) (*pgxpool.Pool, error) {
	config, err := pgxpool.ParseConfig(databaseURL)

	if err != nil {
		return nil, fmt.Errorf("parse db config: %w", err)
	}

	config.MaxConns = 20
	config.MinConns = 2
	config.MaxConnLifetime = time.Hour

	pool, err := pgxpool.NewWithConfig(
		context.Background(),
		config,
	)

	if err != nil {
		return nil, fmt.Errorf("connect to pgsql: %w", err)
	}

	ctx, cancel := context.WithTimeout(
		context.Background(),
		5*time.Second,
	)
	defer cancel()

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping postgres: %w", err)
	}

	return pool, nil
}

// CreateAPIKeysTable creates the API keys table if it does not exist.
func CreateAPIKeysTable(ctx context.Context, db *pgxpool.Pool) error {
	query := `CREATE TABLE IF NOT EXISTS api_keys (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
			name TEXT NOT NULL,
			key_prefix TEXT NOT NULL,
			key_hash TEXT NOT NULL UNIQUE,
			created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
			last_used_at TIMESTAMPTZ,
			revoked_at TIMESTAMPTZ
		);

		CREATE UNIQUE INDEX IF NOT EXISTS one_active_key_per_user
		ON api_keys(user_id)
		WHERE revoked_at IS NULL;`

	_, err := db.Exec(ctx, query)

	if err != nil {
		return err
	}

	return nil
}
