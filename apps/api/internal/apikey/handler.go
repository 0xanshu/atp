package apikey

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/0xanshu/atp/apps/api/internal/middleware"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func (h *Handler) CreateKey(w http.ResponseWriter, r *http.Request) {
	//userID := "KP6DaVDs7zqJn0CO91scrP6uSp1rHRNz"
	userID, ok := middleware.UserID(r.Context())

	if !ok || userID == "" {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var req CreateKeyRequest

	err := json.NewDecoder(r.Body).Decode(&req)

	if err != nil {
		http.Error(w, "invalid req body", http.StatusBadRequest)
		return
	}

	result, err := h.service.CreateKey(r.Context(), userID, req.Name)

	if err != nil {
		if errors.Is(err, ErrKeyAlreadyExists) {
			http.Error(w, err.Error(), http.StatusConflict)
			return
		}
		if errors.Is(err, ErrInvalidName) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		http.Error(w, "api key not cretaed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	// #nosec G117 -- API key secret is intentionally returned once during creation.
	if err := json.NewEncoder(w).Encode(result); err != nil {
		http.Error(w, "failed to encode response", http.StatusInternalServerError)
		return
	}
}

// fetch the user's active API key.
func (h *Handler) GetKey(w http.ResponseWriter, r *http.Request) {
	//userID:="KP6DaVDs7zqJn0CO91scrP6uSp1rHRNz"
	userID, ok := middleware.UserID(r.Context())

	if !ok || userID == "" {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	result, err := h.service.GetActiveKey(r.Context(), userID)
	if err != nil {
		http.Error(w, "failed to get api key", http.StatusInternalServerError)
		return
	}
	if result == nil {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	// #nosec G117 -- API key secret is intentionally returned once during creation.
	if err := json.NewEncoder(w).Encode(result); err != nil {
		http.Error(w, "failed to encode response", http.StatusInternalServerError)
		return
	}
}

// revoke an API key.
func (h *Handler) RevokeKey(w http.ResponseWriter, r *http.Request) {
	//userID := "KP6DaVDs7zqJn0CO91scrP6uSp1rHRNz"
	userID, ok := middleware.UserID(r.Context())

	if !ok || userID == "" {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	err := h.service.RevokeKey(r.Context(), userID)
	if err != nil {
		http.Error(w, "failed to revoke API key", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Ping handles API key ping requests.
func (h *Handler) Ping(w http.ResponseWriter, r *http.Request) {
	authHeader := r.Header.Get("Authorization")
	scheme, secret, found := strings.Cut(authHeader, " ")

	if !found || !strings.EqualFold(scheme, "Bearer") {
		http.Error(w, "missing API key", http.StatusUnauthorized)
		return
	}

	//secret := strings.TrimPrefix(authHeader, "Bearer ")
	secret = strings.TrimSpace(secret)
	if secret == "" {
		http.Error(w, "missing API key", http.StatusUnauthorized)
		return
	}

	valid, err := h.service.Ping(r.Context(), secret)
	if err != nil {
		http.Error(w, "failed to validate API key", http.StatusInternalServerError)
		return
	}

	if !valid {
		http.Error(w, "invalid API key", http.StatusUnauthorized)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	if err := json.NewEncoder(w).Encode(map[string]string{
		"status": "pong",
	}); err != nil {
		return
	}
}
