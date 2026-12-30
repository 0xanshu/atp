// Package main checks database connectivity and schema information.
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/0xanshu/atp/apps/api/internal/config"
	"github.com/0xanshu/atp/apps/api/internal/database"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatal(err)
	}

	db, err := database.NewPostgres(cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	rows, err := db.Query(context.Background(),
		`SELECT table_name
		FROM information_schema.tables
		WHERE table_schema = 'public'
		ORDER BY table_name;`)
	if err != nil {
		log.Fatal(err)
	}
	defer rows.Close()

	fmt.Println("Existing database tables:")

	for rows.Next() {
		var table string
		if err := rows.Scan(&table); err != nil {
			log.Fatal(err)
		}
		fmt.Println("-", table)
	}
	if err := rows.Err(); err != nil {
		log.Fatal(err)
	}
}
