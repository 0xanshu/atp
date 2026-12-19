// Package main is the entry point for the ATP API server.
package main

import (
	"context"
	"log"
	"net/http"
	"time"

	application "github.com/anshu/atp/apps/api"
	"github.com/anshu/atp/apps/api/internal/apikey"
	"github.com/anshu/atp/apps/api/internal/config"
	"github.com/anshu/atp/apps/api/internal/database"
	"github.com/anshu/atp/apps/api/internal/middleware"
	marketprices "github.com/anshu/atp/apps/api/market_prices_percentages"
	"github.com/redis/go-redis/v9"
	"github.com/rs/cors"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	db, err := database.NewPostgres(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer db.Close()

	redisOptions, err := redis.ParseURL(cfg.RedisURL)
	if err != nil {
		log.Fatalf("parse Redis URL: %v", err)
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
		log.Fatalf("create auth schema: %v", err)
	}
	if err := database.CreateAPIKeysTable(ctx, db); err != nil {
		log.Fatalf("create api_keys table: %v", err)
	}
	if err := database.CreateMarketTables(ctx, db); err != nil {
		log.Fatalf("create market tables: %v", err)
	}

	user := middleware.UserAuth(db)
	dbupdate := apikey.NewPostgresRepository(db)
	service := apikey.NewService(dbupdate)
	handler := apikey.NewHandler(service)

	myapp := &application.App{
		DB:    db,
		Redis: rdb,
	}

	mux := http.NewServeMux()
	mux.Handle("POST /api/keys", user(http.HandlerFunc(handler.CreateKey)))
	mux.Handle("GET /api/keys", user(http.HandlerFunc(handler.GetKey)))
	mux.Handle("DELETE /api/keys", user(http.HandlerFunc(handler.RevokeKey)))
	mux.Handle("GET /market-prices-percentages", marketprices.Handler(myapp))
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	srv := &http.Server{
		Addr: cfg.HTTPAddr,
		Handler: cors.New(cors.Options{
			AllowedOrigins:   []string{"http://localhost:3000"},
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
	if err := srv.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}
