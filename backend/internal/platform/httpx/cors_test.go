package httpx_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/analopesdev/lembra/backend/internal/platform/httpx"
)

func TestCORSOnlyAllowsConfiguredOrigins(t *testing.T) {
	h := httpx.CORS([]string{"http://localhost:8081"})(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	for _, c := range []struct {
		origin, allowed string
		status          int
	}{
		{"http://localhost:8081", "http://localhost:8081", http.StatusNoContent},
		{"http://mau.exemplo", "", http.StatusOK},
	} {
		req := httptest.NewRequest(http.MethodOptions, "/v1/auth/verify", nil)
		req.Header.Set("Origin", c.origin)
		req.Header.Set("Access-Control-Request-Method", "POST")
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != c.allowed || rec.Code != c.status {
			t.Errorf("%s: %q %d", c.origin, got, rec.Code)
		}
	}
}
