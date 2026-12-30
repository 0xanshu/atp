// Package middleware contains HTTP middleware for the API.
package middleware

import (
	"context"
	"errors"
	"fmt"
	"log"
	"math"
	"net"
	"net/http"
	"strings"
	"time"

	application "github.com/0xanshu/atp/apps/api"
	"github.com/0xanshu/atp/apps/api/internal/limiter"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type userIDKey struct{}

// DummyUser adds a fixed user ID for local rate-limit testing.
func DummyUser(userID string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := context.WithValue(r.Context(), userIDKey{}, userID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// RateLimit applies the configured token bucket to HTTP requests.
func RateLimit(tb *limiter.TokenBucketLimiter) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			key := clientKey(r)

			allowed, tokensleft, err := tb.Allow(r.Context(), key)
			if err != nil {
				log.Printf("rate limiter unavailable: %v", err)
				next.ServeHTTP(w, r)
				return
			}

			w.Header().Set("X-RateLimit-Limit", fmt.Sprintf("%d", tb.Capacity)) //dont know if to give user this too
			w.Header().Set("X-RateLimit-Remaining", fmt.Sprintf("%.2f", tokensleft))

			if !allowed {
				retryAfter := 1
				if tb.RefillRate > 0 {
					retryAfter = int(math.Ceil(1 / tb.RefillRate))
				}
				if retryAfter < 1 {
					retryAfter = 1
				}
				w.Header().Set("Retry-After", fmt.Sprintf("%d", retryAfter))
				http.Error(w, "Too many Requests", http.StatusTooManyRequests)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func clientKey(r *http.Request) string {
	// Use raw API key if sent
	apiKey := strings.TrimSpace(r.Header.Get("X-API-Key"))
	if apiKey != "" {
		return "key:" + apiKey
	}
	authHeader := strings.TrimSpace(r.Header.Get("Authorization"))
	if strings.HasPrefix(authHeader, "Bearer ") {
		return "key:" + strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
	}

	// Otherwise fall back to ip addr
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		ip := strings.TrimSpace(strings.SplitN(xff, ",", 2)[0])
		if ip != "" {
			return "ip:" + ip
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil && host != "" {
		return "ip:" + host
	}
	return "ip:" + r.RemoteAddr
}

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

// SessionAuth checks that a request has a valid admin session.
func SessionAuth(app *application.App) func(http.Handler) http.Handler {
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
			var role string
			var expiresAt time.Time
			err = app.DB.QueryRow(r.Context(),
				`SELECT u.role, s."expiresAt"
				FROM session AS s
				JOIN "user" AS u ON s."userId" = u.id
				WHERE s.token = $1`,
				token,
			).Scan(&role, &expiresAt)
			if err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					http.Error(w, "unauthorized", http.StatusUnauthorized)
					return
				}
				log.Printf("query admin session: %v", err)
				http.Error(w, "database error", http.StatusInternalServerError)
				return
			}

			if time.Now().After(expiresAt) {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}
			if role != "admin" {
				http.Error(w, "forbidden", http.StatusForbidden)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}
