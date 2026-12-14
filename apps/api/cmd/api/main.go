// Package main is the entry point for the ATP API server.
// to do create defer functions all in one for better code its
package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	app "github.com/anshu/atp/apps/api"
	"github.com/anshu/atp/apps/api/internal/config"
	"github.com/anshu/atp/apps/api/internal/middleware"
	"github.com/redis/go-redis/v9"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	dbURL := os.Getenv("DATABASE_URL")
	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatal(err)
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("close database: %v", err)
		}
	}()

	myapp := &app.App{DB: db} //connects to db
	// _ = myapp

	gaurd := middleware.SessionAuth(myapp)

	mux.Handle("/internal", gaurd(http.HandlerFunc(getInternalData)))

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
		log.Fatalf("could not connect to Redis: %v", err)
	}
	fmt.Println(pong) // PONG

	rdb.Ping(ctx)

	log.Printf("api listening on %s (env=%s)", cfg.HTTPAddr, cfg.Env)
	if err := srv.ListenAndServe(); err != nil {
		log.Fatal(err)
	}

}

func getInternalData(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if _, err := w.Write([]byte(`{"message": "hellooo"}`)); err != nil {
		log.Printf("write internal response: %v", err)
	}
}
