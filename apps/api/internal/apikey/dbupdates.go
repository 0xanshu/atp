package apikey

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// defines the database operations required for API keys.
type Dbupdate interface {
	GetActiveKey(ctx context.Context, userID string) (*APIKey, error)
	CreateKey(ctx context.Context, key APIKey, keyHash string) error
	RevokeKey(ctx context.Context, userID string) error
	ValidateKey(ctx context.Context, keyHash string) (bool, error)
	GetUserIDByKey(ctx context.Context, keyHash string) (string, error)
}

// implements API key storage using PostgreSQL.
type PostgresRepository struct {
	db *pgxpool.Pool
}

// creates a new PostgreSQL API key repository.
func NewPostgresRepository(db *pgxpool.Pool) *PostgresRepository {
	return &PostgresRepository{
		db: db,
	}
}

// retrieves the active API key for a user.
func (r *PostgresRepository) GetActiveKey(ctx context.Context, userID string) (*APIKey, error) {
	var key APIKey

	err := r.db.QueryRow(ctx,
		`SELECT user_id, name, key_prefix, created_at, last_used_at, revoked_at
        FROM api_keys
        WHERE user_id = $1 AND revoked_at IS NULL
        LIMIT 1`, userID).Scan(
		&key.UserID,
		&key.Name,
		&key.KeyPrefix,
		&key.CreatedAt,
		&key.LastUsedAt,
		&key.RevokedAt,
	)

	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &key, nil
}

// stores a new API key for a user.
func (r *PostgresRepository) CreateKey(ctx context.Context, key APIKey, keyHash string) error {
	_, err := r.db.Exec(ctx,
		`INSERT INTO api_keys (user_id, name, key_prefix, key_hash, created_at)
        VALUES ($1, $2, $3, $4, $5)`,
		key.UserID,
		key.Name,
		key.KeyPrefix,
		keyHash,
		key.CreatedAt,
	)

	if err != nil {
		var pgErr *pgconn.PgError
		pgErr, ok := err.(*pgconn.PgError)

		if ok && pgErr.Code == "23505" {
			return ErrKeyAlreadyExists
		}
		return err
	}
	return nil
}

// revokes the user's active API key.
func (r *PostgresRepository) RevokeKey(ctx context.Context, userID string) error {
	_, err := r.db.Exec(ctx,
		`UPDATE api_keys
        SET revoked_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND revoked_at IS NULL`,
		userID,
	)

	return err
}

// ValidateKey validates the API key and updates its last used time.
func (r *PostgresRepository) ValidateKey(ctx context.Context, keyHash string) (bool, error) {
	var valid bool

	err := r.db.QueryRow(ctx,
		`UPDATE api_keys
        SET last_used_at = CURRENT_TIMESTAMP
        WHERE key_hash = $1 AND revoked_at IS NULL
        RETURNING true`,
		keyHash,
	).Scan(&valid)

	if err == pgx.ErrNoRows {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return valid, nil
}

func (r *PostgresRepository) GetUserIDByKey(ctx context.Context, keyHash string) (string, error) {
	var userID string

	err := r.db.QueryRow(ctx,
		`UPDATE api_keys
        SET last_used_at = CURRENT_TIMESTAMP
        WHERE key_hash = $1 AND revoked_at IS NULL
        RETURNING user_id`,
		keyHash,
	).Scan(&userID)

	if err != nil {
		return "", err
	}

	return userID, nil
}
