package middleware

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"log"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"
)

type APIKeyRepository interface {
	GetUserIDByKey(ctx context.Context, keyHash string) (string, error)
}

func hashAPIKey(secret string) string {
	sum := sha256.Sum256([]byte(secret))
	return hex.EncodeToString(sum[:])
}

// checks whether the request has a valid API key.
func APIKeyAuth(repo APIKeyRepository) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			scheme, secret, found := strings.Cut(authHeader, " ")

			if !found || !strings.EqualFold(scheme, "Bearer") {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}

			secret = strings.TrimSpace(secret)
			if secret == "" {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}

			keyHash := hashAPIKey(secret)

			userID, err := repo.GetUserIDByKey(r.Context(), keyHash)
			if err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					http.Error(w, "unauthorized", http.StatusUnauthorized)
					return
				}

				log.Printf("validate API key: %v", err)
				http.Error(w, "database error", http.StatusInternalServerError)
				return
			}

			ctx := context.WithValue(r.Context(), userIDKey{}, userID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
