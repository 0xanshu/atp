package apikey

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Dbupdate interface {
    GetActiveKey(ctx context.Context, userID string) (*APIKey, error)
    CreateKey(ctx context.Context, key APIKey, keyHash string) error
    //ValidateKey(ctx context.Context, keyHash string) (bool, error)
}

type PostgresRepository struct {
    db *pgxpool.Pool
}

func NewPostgresRepository(db *pgxpool.Pool) *PostgresRepository {
    return &PostgresRepository{
        db: db,
    }
}

func (r *PostgresRepository) GetActiveKey(ctx context.Context, userID string) (*APIKey, error) {
    var key APIKey

    err := r.db.QueryRow(ctx, 
        `SELECT user_id, name, key_prefix, created_at, last_used_at, revoked_at
        FROM api_keys
        WHERE user_id = $1 AND revoked_at IS NULL
        LIMIT 1`, userID).Scan(
        &key.UserID, //$1 qparams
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

    return err
}

//func(r *PostgresRepository) ValidateKey(ctx context.Context, keyHash string) (bool, error){
  //  result, err:= r.db.Exec(ctx,
   //             ``,keyhash)
//
  //  return false , err
//}