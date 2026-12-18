// Package main is the entry point for the ATP API server.
package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/anshu/atp/apps/api/internal/apikey"
	"github.com/anshu/atp/apps/api/internal/config"
	"github.com/anshu/atp/apps/api/internal/database"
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

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := database.CreateAPIKeysTable(ctx, db); err != nil {
		log.Fatalf("create api_keys table: %v", err)
	}
	dbupdate := apikey.NewPostgresRepository(db)
	service := apikey.NewService(dbupdate)
	handler := apikey.NewHandler(service)

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/keys", handler.CreateKey)
	mux.HandleFunc("GET /api/keys", handler.GetKey)
	mux.HandleFunc("DELETE /api/keys", handler.RevokeKey)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	srv := &http.Server{
		Addr: cfg.HTTPAddr,
		Handler: cors.New(cors.Options{
			AllowedOrigins: []string{"http://localhost:3000"},
			AllowedMethods: []string{"GET", "POST", "DELETE", "OPTIONS"},
			AllowedHeaders: []string{"Content-Type", "Authorization"},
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
