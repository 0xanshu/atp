// Package apikey handles API key generation and storage.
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

// APIKey represents an API key stored in the database.
type APIKey struct {
	UserID     string     `json:"-"`
	Name       string     `json:"name"`
	KeyPrefix  string     `json:"key_prefix"`
	CreatedAt  time.Time  `json:"created_at"`
	LastUsedAt *time.Time `json:"last_used_at,omitempty"`
	RevokedAt  *time.Time `json:"revoked_at,omitempty"`
}

// CreateKeyRequest contains the data required to create an API key.
type CreateKeyRequest struct {
	Name string `json:"name"`
}

// CreateKeyResponse contains the result of API key creation.
type CreateKeyResponse struct {
	APIKey APIKey `json:"api_key"`
	// #nosec G117 -- API key secret is intentionally returned once during creation.
	Secret string `json:"secret"`
}

// generating the key
const defPre = "atp_"

func generateSecret() (string, error) {
	hasher := make([]byte, 32)

	if _, err := rand.Read(hasher); err != nil {
		return "", err
	}

	secret := defPre + hex.EncodeToString(hasher)

	return secret, nil
}

func hashing(secret string) string {
	sum := sha256.Sum256([]byte(secret))
	return hex.EncodeToString(sum[:])
}

// ErrKeyAlreadyExists indicates that a user already has an active API key.
var ErrKeyAlreadyExists = errors.New("user already has an active API key")

// ErrInvalidName indicates that the API key name is empty or whitespace-only.
var ErrInvalidName = errors.New("name needed")

// Service handles API key business logic.
type Service struct {
	repo Dbupdate
}

// NewService creates a new API key service.
func NewService(repo Dbupdate) *Service {
	return &Service{
		repo: repo,
	}
}

// CreateKey generates and stores an API key.
func (s *Service) CreateKey(ctx context.Context, userID, name string) (*CreateKeyResponse, error) {

	name = strings.TrimSpace(name)
	if name == "" {
		return nil, ErrInvalidName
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

// GetActiveKey retrieves the user's existing active API key.
func (s *Service) GetActiveKey(ctx context.Context, userID string) (*APIKey, error) {
	return s.repo.GetActiveKey(ctx, userID)
}

// RevokeKey revokes the user's active API key.
func (s *Service) RevokeKey(ctx context.Context, userID string) error {
	return s.repo.RevokeKey(ctx, userID)
}

// Ping validates an API key and records its usage.
func (s *Service) Ping(ctx context.Context, secret string) (bool, error) {
	if secret == "" {
		return false, nil
	}

	keyHash := hashing(secret)

	return s.repo.ValidateKey(ctx, keyHash)
}

// get user info then check conditions
// generate the secret and create api key record
// hash and save key
