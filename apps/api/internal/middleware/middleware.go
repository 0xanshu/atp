// Package middleware contains HTTP middleware for the API.
package middleware

import (
	"database/sql"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	app "github.com/anshu/atp/apps/api"
)

// SessionAuth checks that a request has a valid admin session.
func SessionAuth(db *app.App) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cookie, err := r.Cookie("better-auth.session_token")
			if err != nil {
				http.Error(w, "The cookie is missing", http.StatusUnauthorized)
				return
			}

			token := strings.SplitN(cookie.Value, ".", 2)[0]

			var (
				role      string
				expiresAt time.Time
			)

			query := `
			SELECT u.role, s."expiresAt"
			FROM session s
			JOIN "user" u ON s."userId" = u.id
			WHERE s.token = $1
			`

			err = db.DB.QueryRowContext(r.Context(), query, token).Scan(
				&role,
				&expiresAt,
			)
			if err != nil {
				if errors.Is(err, sql.ErrNoRows) {
					http.Error(w, "Session not found", http.StatusUnauthorized)
					return
				}
				log.Printf("query session: %v", err)
				http.Error(w, "Database error", http.StatusInternalServerError)
				return
			}

			if time.Now().After(expiresAt) {
				http.Error(w, "Expired session", http.StatusUnauthorized)
				return
			}

			if role != "admin" {
				http.Error(w, "Forbidden: Admins only", http.StatusForbidden)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}
