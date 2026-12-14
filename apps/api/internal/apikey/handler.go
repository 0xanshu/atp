package apikey

import (
	"encoding/json"
	"errors"
	"net/http"
)

// Handler handles HTTP requests related to API keys.
type Handler struct {
	service *Service
}

// NewHandler creates a new API key HTTP handler.
func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

type userIDKey struct{}

// CreateKey handles requests to create an API key.
func (h *Handler) CreateKey(w http.ResponseWriter, r *http.Request) {
	//userID := "NtQXD4uCm6rNnXhava8NXDz5BAwynE7x"
	userID, check := r.Context().Value(userIDKey{}).(string)

	if !check || userID == "" {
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

	//if err != nil {
	//	http.Error(w, "api key not created", http.StatusInternalServerError)
	//	return
	//}

	if err != nil {
		if errors.Is(err, ErrKeyAlreadyExists) {
			http.Error(w, err.Error(), http.StatusConflict)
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
