//go:build integration

package httpx_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	authpg "github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/postgres"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/security"
	authapp "github.com/analopesdev/lembra/backend/internal/modules/auth/app"
	"github.com/analopesdev/lembra/backend/internal/platform/database"
	"github.com/analopesdev/lembra/backend/internal/platform/httpx"
)

type inbox struct{ last string }

func (i *inbox) SendLoginCode(_ context.Context, _, code string) error { i.last = code; return nil }

func TestAuthFlowAgainstPostgres(t *testing.T) {
	url := os.Getenv("LEMBRA_TEST_DATABASE_URL")
	if url == "" {
		t.Skip("sem LEMBRA_TEST_DATABASE_URL")
	}
	ctx := context.Background()
	pool, err := database.Open(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	if err := database.Migrate(ctx, pool); err != nil {
		t.Fatal(err)
	}
	clock := kernel.NewFakeClock(time.Date(2026, 3, 10, 10, 0, 0, 0, time.UTC))
	ids := kernel.UUIDv7Generator{}
	secrets, _ := security.New(strings.Repeat("k", security.MinSecretLen))
	repo, box := authpg.New(pool), &inbox{}
	service := authapp.New(authapp.Deps{IDs: ids, Clock: clock, Codes: repo, Users: repo, Sessions: repo, Mailer: box, Secrets: secrets, Tokens: secrets})
	h := httpx.NewHandler(slog.New(slog.DiscardHandler), clock, ids, nil, "production", "", httpx.WithAuth(service, secrets))

	post := func(path string, body map[string]string) (int, map[string]string) {
		raw, _ := json.Marshal(body)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, path, bytes.NewReader(raw)))
		out := map[string]string{}
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec.Code, out
	}
	email := fmt.Sprintf("%s@teste.dev", ids.NewID())
	want := func(step string, got, code int) {
		t.Helper()
		if got != code {
			t.Fatalf("%s: %d, esperado %d", step, got, code)
		}
	}

	status, _ := post("/v1/auth/code", map[string]string{"email": email})
	want("pedir código", status, http.StatusAccepted)
	status, _ = post("/v1/auth/code", map[string]string{"email": email})
	want("reenvio imediato", status, http.StatusTooManyRequests)
	wrong := "000000"
	if box.last == wrong {
		wrong = "111111"
	}
	status, _ = post("/v1/auth/verify", map[string]string{"email": email, "code": wrong})
	want("código errado", status, http.StatusUnauthorized)
	status, first := post("/v1/auth/verify", map[string]string{"email": email, "code": box.last, "device": "teste"})
	want("código certo", status, http.StatusOK)
	status, _ = post("/v1/auth/verify", map[string]string{"email": email, "code": box.last})
	want("código reutilizado", status, http.StatusUnauthorized)
	status, second := post("/v1/auth/refresh", map[string]string{"refreshToken": first["refreshToken"]})
	want("refresh", status, http.StatusOK)
	status, _ = post("/v1/auth/refresh", map[string]string{"refreshToken": first["refreshToken"]})
	want("refresh reutilizado", status, http.StatusUnauthorized)
	status, _ = post("/v1/auth/refresh", map[string]string{"refreshToken": second["refreshToken"]})
	want("família revogada", status, http.StatusUnauthorized)

	clock.Advance(time.Minute)
	status, _ = post("/v1/auth/code", map[string]string{"email": email})
	want("novo código", status, http.StatusAccepted)
	raw, _ := json.Marshal(map[string]string{"email": email, "code": box.last, "name": "Ana"})
	req := httptest.NewRequest(http.MethodPost, "/v1/auth/verify", bytes.NewReader(raw))
	req.Header.Set("X-Lembra-Client", "web")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	cookies := rec.Result().Cookies()
	if rec.Code != http.StatusOK || len(cookies) != 1 || !cookies[0].HttpOnly || !cookies[0].Secure ||
		strings.Contains(rec.Body.String(), "refreshToken") || !strings.Contains(rec.Body.String(), `"name":"Ana"`) {
		t.Fatalf("web: %d %v %s", rec.Code, cookies, rec.Body.String())
	}
}
