package middleware

import (
	"database/sql"
	"net/http"
	"strings"
	"time"

	app "github.com/anshu/atp/apps/api"
)

func SessionAuth(db *app.App) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

			//take cookie
			cookie, err := r.Cookie("better-auth.session_token")
			if err != nil {
				http.Error(w, "The cookie is missing", http.StatusUnauthorized)
				return
			}

			token := strings.Split(cookie.Value, ".")[0]

			var (
				userID    string
				email     string
				role      string
				expiresAt time.Time
			)

			query := `
			SELECT u.id, u.email, u.role, s."expiresAt"
			FROM session s
			JOIN "user" u ON s "userId"=u.id
			where s.token=$1
			`

			err = db.DB.QueryRowContext(r.Context(), query, token).Scan(
				&userID,
				&email,
				&role,
				&expiresAt,
			)
			if err != nil {
				if err == sql.ErrNoRows {
					http.Error(w, "Session not found", http.StatusUnauthorized)
					return
				}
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

//take cookie and check if the cookie exists if no cancel http.unauthorized
//of exists break it into token.signature and search in database
//if doesnt exists in database do http.statusforbidden
//http.Error(w, "Forbidden: Admins only", http.StatusForbidden)
