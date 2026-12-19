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

// CreateMarketTables creates the market pool and percentage tables if missing.
func CreateMarketTables(ctx context.Context, db *pgxpool.Pool) error {
	poolQuery := `
	CREATE TABLE IF NOT EXISTS market_pool (
		pair_id int PRIMARY KEY,
		market_1_pool decimal(18,3) NOT NULL,
		market_2_pool decimal(18,3) NOT NULL,
		updated_at timestamp
	);`
	if _, err := db.Exec(ctx, poolQuery); err != nil {
		return fmt.Errorf("create market_pool table: %w", err)
	}

	probabilityQuery := `
	CREATE TABLE IF NOT EXISTS market_prob (
		pair_id int PRIMARY KEY,
		m1_n1 int,
		m1_n2 int,
		m2_n1 int,
		m2_n2 int,
		updated_at timestamp
	);`
	if _, err := db.Exec(ctx, probabilityQuery); err != nil {
		return fmt.Errorf("create market_prob table: %w", err)
	}
	return nil
}

// CreateAuthSchema creates the Better Auth tables if they do not exist,
// so the API can start on a fresh database.
func CreateAuthSchema(ctx context.Context, db *pgxpool.Pool) error {
	query := `
	CREATE TABLE IF NOT EXISTS "user" (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		email TEXT NOT NULL UNIQUE,
		"emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
		image TEXT,
		"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		role TEXT,
		banned BOOLEAN,
		"banReason" TEXT,
		"banExpires" TIMESTAMPTZ
	);

	CREATE TABLE IF NOT EXISTS session (
		id TEXT PRIMARY KEY,
		"expiresAt" TIMESTAMPTZ NOT NULL,
		token TEXT NOT NULL UNIQUE,
		"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		"ipAddress" TEXT,
		"userAgent" TEXT,
		"userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
		"impersonatedBy" TEXT
	);

	CREATE TABLE IF NOT EXISTS account (
		id TEXT PRIMARY KEY,
		"accountId" TEXT NOT NULL,
		"providerId" TEXT NOT NULL,
		"userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
		"accessToken" TEXT,
		"refreshToken" TEXT,
		"idToken" TEXT,
		"accessTokenExpiresAt" TIMESTAMPTZ,
		"refreshTokenExpiresAt" TIMESTAMPTZ,
		scope TEXT,
		password TEXT,
		"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

	CREATE TABLE IF NOT EXISTS verification (
		id TEXT PRIMARY KEY,
		identifier TEXT NOT NULL,
		value TEXT NOT NULL,
		"expiresAt" TIMESTAMPTZ NOT NULL,
		"createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
		"updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);`

	_, err := db.Exec(ctx, query)
	return err
}
