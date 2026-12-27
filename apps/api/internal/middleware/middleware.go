// Package middleware contains HTTP middleware for the API.
package middleware

import (
	"context"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type userIDKey struct{}

// UserID returns the signed-in user's ID stored by UserAuth.
func UserID(ctx context.Context) (string, bool) {
	id, ok := ctx.Value(userIDKey{}).(string)
	return id, ok && id != ""
}

// UserAuth checks for a valid session (any role) and stores the user ID.
func UserAuth(db *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cookie, err := r.Cookie("better-auth.session_token")
			if err != nil {
				cookie, err = r.Cookie("__Secure-better-auth.session_token")
			}
			if err != nil {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}

			token := strings.SplitN(cookie.Value, ".", 2)[0]

			var (
				userID    string
				expiresAt time.Time
			)
			err = db.QueryRow(r.Context(),
				`SELECT "userId", "expiresAt" FROM session WHERE token = $1`,
				token,
			).Scan(&userID, &expiresAt)
			if err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					http.Error(w, "unauthorized", http.StatusUnauthorized)
					return
				}
				log.Printf("query session: %v", err)
				http.Error(w, "database error", http.StatusInternalServerError)
				return
			}

			if time.Now().After(expiresAt) {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}

			ctx := context.WithValue(r.Context(), userIDKey{}, userID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
