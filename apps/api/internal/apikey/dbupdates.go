package apikey

import "context"

type Dbupdate interface {
    GetActiveKey(ctx context.Context, userID string) (*APIKey, error)
    CreateKey(ctx context.Context, key APIKey, keyHash string) error
}