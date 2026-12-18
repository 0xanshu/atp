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
	app "github.com/anshu/atp/apps/api"
	"github.com/anshu/atp/apps/api/internal/middleware"
	_ "github.com/jackc/pgx/v5/stdlib"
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

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	err = db.PingContext(ctx)
	cancel()
	if err != nil {
		return fmt.Errorf("connect to database: %w", err)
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

	myapp := &app.App{DB: db}
	guard := middleware.SessionAuth(myapp)
	mux.Handle("/internal", guard(http.HandlerFunc(getInternalData)))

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
