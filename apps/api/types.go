// Package app contains shared application types and dependencies.
package app

import "database/sql"

// App holds dependencies used by API handlers and middleware.
type App struct {
	DB *sql.DB
}
