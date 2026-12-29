package config

import (
	"fmt"

	"github.com/caarlos0/env/v11"
)

// holds the settings required to run the API.
type Config struct {
	Env         string `env:"APP_ENV" envDefault:"development"`
	DatabaseURL string `env:"DATABASE_URL,required"`
	RedisURL    string `env:"REDIS_URL,required"`
	LedgerURL   string `env:"LEDGER_URL" envDefault:"http://localhost:3068"`
	HTTPAddr    string `env:"HTTP_ADDR" envDefault:":8080"`
}

// load up env variables, gives out error for any missing one
func Load() (*Config, error) {
	cfg := &Config{}
	if err := env.Parse(cfg); err != nil {
		return nil, fmt.Errorf("load config: %w", err)
	}
	return cfg, nil
}
