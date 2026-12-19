package market_prices_percentages

import (
	"encoding/json"
	"math/big"
	"net/http"
	"net/http/httptest"
	"testing"

	application "github.com/anshu/atp/apps/api"
	marketservices "github.com/anshu/atp/apps/api/internal/market_service"
	"github.com/jackc/pgx/v5/pgtype"
)

func TestDecodeRedisPairsRejectsMissingExpectedPair(t *testing.T) {
	firstPair := `{"pool":{"market_1_pool":"1.000","market_2_pool":"2.000"},"percentages":{"m1_n1":"1","m1_n2":"2","m2_n1":"3","m2_n2":"4"}}`

	_, err := decodeRedisPairs([]int{1, 2}, []interface{}{firstPair, nil})
	if err == nil {
		t.Fatal("decodeRedisPairs() accepted a missing cache entry")
	}
}

func TestPairsJSONShape(t *testing.T) {
	pair := marketservices.Pairs{
		Pool: marketservices.Pool{
			Pool1: "123.450",
			Pool2: "0.025",
		},
		Percentages: marketservices.Percentages{
			M1N1: "25",
			M1N2: "75",
			M2N1: "30",
			M2N2: "70",
		},
	}

	got, err := json.Marshal(pair)
	if err != nil {
		t.Fatalf("marshal pair: %v", err)
	}
	const want = `{"pool":{"market_1_pool":"123.450","market_2_pool":"0.025"},"percentages":{"m1_n1":"25","m1_n2":"75","m2_n1":"30","m2_n2":"70"}}`
	if string(got) != want {
		t.Fatalf("JSON = %s, want %s", got, want)
	}
}

func TestDecimalStringPreservesScale(t *testing.T) {
	got, err := decimalString(pgtype.Numeric{
		Int:   big.NewInt(123450),
		Exp:   -3,
		Valid: true,
	})
	if err != nil {
		t.Fatalf("decimalString() error = %v", err)
	}
	if got != "123.450" {
		t.Fatalf("decimalString() = %q, want %q", got, "123.450")
	}
}

func TestHandlerReturnsErrorWhenBothStoresAreUnavailable(t *testing.T) {
	response := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/market-prices-percentages", nil)

	Handler(&application.App{}).ServeHTTP(response, request)

	if response.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", response.Code, http.StatusInternalServerError)
	}
}
