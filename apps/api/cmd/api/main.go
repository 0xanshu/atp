// Package main is the entry point for the ATP API server.
package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"

	application "github.com/0xanshu/atp/apps/api"
	"github.com/0xanshu/atp/apps/api/internal/apikey"
	"github.com/0xanshu/atp/apps/api/internal/config"
	"github.com/0xanshu/atp/apps/api/internal/database"
	"github.com/0xanshu/atp/apps/api/internal/games"
	"github.com/0xanshu/atp/apps/api/internal/limiter"
	"github.com/0xanshu/atp/apps/api/internal/middleware"
	marketprices "github.com/0xanshu/atp/apps/api/market_prices_percentages"
	"github.com/redis/go-redis/v9"
	"github.com/rs/cors"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("config: %w", err)
	}

	db, err := database.NewPostgres(cfg.DatabaseURL)
	if err != nil {
		return fmt.Errorf("database: %w", err)
	}
	defer db.Close()

	redisOptions, err := redis.ParseURL(cfg.RedisURL)
	if err != nil {
		return fmt.Errorf("parse Redis URL: %w", err)
	}
	rdb := redis.NewClient(redisOptions)
	defer func() {
		if err := rdb.Close(); err != nil {
			log.Printf("close Redis client: %v", err)
		}
	}()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := database.CreateAuthSchema(ctx, db); err != nil {
		return fmt.Errorf("create auth schema: %w", err)
	}
	if err := database.CreateAPIKeysTable(ctx, db); err != nil {
		return fmt.Errorf("create api_keys table: %w", err)
	}
	if err := database.CreateMarketTables(ctx, db); err != nil {
		return fmt.Errorf("create market tables: %w", err)
	}

	//for each user the tb is made and checked before middleware
	tb := limiter.NewRedisTokenBucket(rdb, 15, 2)

	ratelimit := middleware.RateLimit(tb)

	user := middleware.UserAuth(db)
	dbupdate := apikey.NewPostgresRepository(db)
	service := apikey.NewService(dbupdate)
	apiHandler := apikey.NewHandler(service)

	myapp := &application.App{
		DB:    db,
		Redis: rdb,
	}

	mux := http.NewServeMux()
	mux.Handle("POST /api/keys", user(http.HandlerFunc(apiHandler.CreateKey)))
	mux.Handle("GET /api/keys", user(http.HandlerFunc(apiHandler.GetKey)))
	mux.Handle("DELETE /api/keys", user(http.HandlerFunc(apiHandler.RevokeKey)))

	gamesHandler := games.NewHandler(games.NewMemoryStore())
	mux.Handle("GET /v1/games", user(http.HandlerFunc(gamesHandler.ListGames)))
	if cfg.Env != "production" {
		marketPricesHandler := middleware.DummyUser("test-user")(ratelimit(marketprices.Handler(myapp)))
		mux.Handle("GET /market-prices-percentages", marketPricesHandler)
	} else {
		mux.Handle("GET /market-prices-percentages", ratelimit(user(marketprices.Handler(myapp))))
	}

	if cfg.Env != "production" {
		mux.HandleFunc("DELETE /__test/rate-limit", func(w http.ResponseWriter, r *http.Request) {
			if err := tb.Reset(r.Context(), "user:test-user"); err != nil {
				http.Error(w, "could not reset test rate limit", http.StatusInternalServerError)
				return
			}
			w.WriteHeader(http.StatusNoContent)
		})
	}

	mux.HandleFunc("GET /v1/ping", apiHandler.Ping)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	admin := middleware.SessionAuth(myapp)
	mux.Handle("/internal", admin(http.HandlerFunc(getInternalData)))

	srv := &http.Server{
		Addr: cfg.HTTPAddr,
		Handler: cors.New(cors.Options{
			AllowedOrigins:   []string{cfg.AllowedWebOrigin},
			AllowedMethods:   []string{"GET", "POST", "DELETE", "OPTIONS"},
			AllowedHeaders:   []string{"Content-Type", "Authorization"},
			AllowCredentials: true,
		}).Handler(mux),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("api listening on %s (env=%s)", cfg.HTTPAddr, cfg.Env)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		return fmt.Errorf("serve API: %w", err)
	}
	return nil
}

func getInternalData(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if _, err := w.Write([]byte(`{"message": "hellooo"}`)); err != nil {
		log.Printf("write internal response: %v", err)
	}
}
