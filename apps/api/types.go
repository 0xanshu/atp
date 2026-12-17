package app

import (
	"database/sql"

	"github.com/redis/go-redis/v9"
)

type App struct {
	DB    *sql.DB
	Redis *redis.Client
}
