// Package main is the entry point for the ATP API server.
package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"time"

	app "github.com/anshu/atp/apps/api"
	"github.com/anshu/atp/apps/api/internal/config"
	"github.com/anshu/atp/apps/api/internal/middleware"
	marketprices "github.com/anshu/atp/apps/api/market_prices_percentages"
	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/redis/go-redis/v9"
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

	db, err := sql.Open("pgx", cfg.DatabaseURL)
	if err != nil {
		return fmt.Errorf("open database: %w", err)
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("close database: %v", err)
		}
	}()

	dbctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	err = db.PingContext(dbctx)
	cancel()
	if err != nil {
		return fmt.Errorf("connect to database: %w", err)
	}

	// var redis_sentinels = os.Getenv("REDIS_SENTINALS")
	// var redis_master = os.Getenv("REDIS_MASTER_NAME")
	// var redis_password = os.Getenv("REDIS_PASSWORD")

	// sentinelAddrs := strings.Split(redis_sentinels, ",")

	// rdb := redis.NewFailoverClient(&redis.FailoverOptions{
	// 	MasterName:    redis_master,
	// 	SentinelAddrs: sentinelAddrs,
	// 	Password:      redis_password,
	// 	DB:            0,
	// })

	// redisClient = rdb

	rdb := redis.NewClient(&redis.Options{
		Addr:     "localhost:6379",
		Password: "",
		DB:       0,
	})

	//Verify connection
	var ctx = context.Background()
	pong, err := rdb.Ping(ctx).Result()
	if err != nil {
		return fmt.Errorf("couldnt connect to redis: %w", err)
	}
	fmt.Println(pong) // PONG

	rdb.Ping(ctx)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	myapp := &app.App{DB: db, Redis: rdb}
	guard := middleware.SessionAuth(myapp)
	mux.Handle("/internal", guard(http.HandlerFunc(getInternalData)))
	mux.Handle("GET /market-prices-percentages", marketprices.Handler(myapp.Redis, myapp.DB))

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           mux,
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
