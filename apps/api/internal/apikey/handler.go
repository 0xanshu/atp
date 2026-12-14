package apikey

import (
	"encoding/json"
	"errors"
	"net/http"
)

type Handler struct {
    service *Service
}

func NewHandler(service *Service) *Handler {
    return &Handler{
        service: service,
    }
}

//type userIDKey struct{}

func (h *Handler) CreateKey(w http.ResponseWriter, r *http.Request) {
	userID := "NtQXD4uCm6rNnXhava8NXDz5BAwynE7x"
	//userID, check := r.Context().Value(userIDKey{}).(string)

	//if !check||userID ==""{
	//	http.Error(w, "unauthorized", http.StatusUnauthorized)
    //	return
	//}

	var req CreateKeyRequest

	err := json.NewDecoder(r.Body).Decode(&req)

	if err != nil {
    http.Error(w, "invalid req body", http.StatusBadRequest)
    return
	}

	result, err := h.service.CreateKey(r.Context(), userID, req.Name)

	//if err != nil {
    //http.Error(w, "api key not created", http.StatusInternalServerError)
    //return}

	if err!= nil{
		if errors.Is(err, ErrKeyAlreadyExists){
			http.Error(w, err.Error(), http.StatusConflict)
        	return
		}
		http.Error(w, "api key not cretaed", http.StatusInternalServerError)
    	return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(result)

}