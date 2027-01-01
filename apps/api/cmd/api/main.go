// Package main is the entry point for the ATP API server.
package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/0xanshu/atp/apps/api/internal/apikey"
	"github.com/0xanshu/atp/apps/api/internal/config"
	"github.com/0xanshu/atp/apps/api/internal/database"
	"github.com/0xanshu/atp/apps/api/internal/games"
	"github.com/0xanshu/atp/apps/api/internal/middleware"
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

	if err := database.CreateAuthSchema(ctx, db); err != nil {
		log.Fatalf("create auth schema: %v", err)
	}
	if err := database.CreateAPIKeysTable(ctx, db); err != nil {
		log.Fatalf("create api_keys table: %v", err)
	}

	user := middleware.UserAuth(db)
	dbupdate := apikey.NewPostgresRepository(db)
	apiKeyAuth := middleware.APIKeyAuth(dbupdate)
	service := apikey.NewService(dbupdate)
	apiHandler := apikey.NewHandler(service)

	mux := http.NewServeMux()
	mux.Handle("POST /api/keys", user(http.HandlerFunc(apiHandler.CreateKey)))
	mux.Handle("GET /api/keys", user(http.HandlerFunc(apiHandler.GetKey)))
	mux.Handle("DELETE /api/keys", user(http.HandlerFunc(apiHandler.RevokeKey)))
	mux.HandleFunc("GET /v1/ping", apiHandler.Ping)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	// games api routes
	gamesHandler := games.NewHandler(games.NewMemoryStore())
	mux.Handle("GET /api/games", user(http.HandlerFunc(gamesHandler.ListGames)))
	mux.Handle("GET /v1/games", apiKeyAuth(http.HandlerFunc(gamesHandler.ListGames)))
	mux.Handle("POST /v1/games", apiKeyAuth(http.HandlerFunc(gamesHandler.PlaceBet)))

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
