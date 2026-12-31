package admin

import (
	"log"
	"net/http"
)

func GetInternalData(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if _, err := w.Write([]byte(`{"message": "hellooo"}`)); err != nil {
		log.Printf("write internal response: %v", err)
	}
}
