package apikey

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strings"
	"time"
)

//types of data structs
type APIKey struct {
	UserID     string     `json:"-"`
	Name       string     `json:"name"`
	KeyPrefix  string     `json:"key_prefix"`
	CreatedAt  time.Time  `json:"created_at"`
	LastUsedAt *time.Time `json:"last_used_at,omitempty"`
	RevokedAt  *time.Time `json:"revoked_at,omitempty"`
}

type CreateKeyRequest struct {
	Name string `json:"name"`
}

type CreateKeyResponse struct {
	APIKey APIKey `json:"api_key"`
	Secret string `json:"secret"`
}
//generating the key
const def_pre= "atp_"
func generateSecret()(string , error){
	hasher := make([]byte, 32)

	if _, err := rand.Read(hasher); err != nil {
		return "", err
	}

	secret := def_pre + hex.EncodeToString(hasher)

	return secret, nil
}

func hashing(secret string)string{
	sum:= sha256.Sum256([]byte(secret));
	return hex.EncodeToString(sum[:])
}
//check if key exists as only one key allowed per user
var ErrKeyAlreadyExists = errors.New("an active API key already exists")

type Service struct {
    repo Dbupdate
}

func NewService(repo Dbupdate) *Service {
    return &Service{
        repo: repo,
    }
}
//get user info then check conditions
//generate the secret and create api key record
//hash and save key
func (s *Service) CreateKey(ctx context.Context, userID, name string) (*CreateKeyResponse, error) {
	
    name = strings.TrimSpace(name)
    if name == "" {
        return nil, errors.New("name needed")
    }

    existing, err := s.repo.GetActiveKey(ctx, userID)
    if err != nil {
        return nil, err
    }
    if existing != nil {
        return nil, ErrKeyAlreadyExists
    }

    secret, err := generateSecret()
    if err != nil {
        return nil, err
    }

    key := APIKey{
        UserID:    userID,
        Name:      name,
        KeyPrefix: secret[:12],
        CreatedAt: time.Now().UTC(),
    }

    if err := s.repo.CreateKey(ctx, key, hashing(secret)); err != nil {
        return nil, err
    }
	

    return &CreateKeyResponse{APIKey: key, Secret: secret}, nil
}
