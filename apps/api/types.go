// Package app contains clients shared by API handlers and services.
package app

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

// App holds the shared PostgreSQL and Redis clients.
type App struct {
	DB    *pgxpool.Pool
	Redis *redis.Client
}
