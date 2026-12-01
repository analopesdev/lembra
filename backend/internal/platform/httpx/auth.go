package httpx

import (
	"encoding/json"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	authapp "github.com/analopesdev/lembra/backend/internal/modules/auth/app"
	"github.com/analopesdev/lembra/backend/internal/platform/apigen"
)

const (
	maxBody        = 4 << 10
	maxDevice      = 80
	authPerWindow  = 20
	authWindow     = time.Minute
	authPathPrefix = "/v1/auth/"
	bearerPrefix   = "Bearer "
)

type TokenVerifier interface {
	UserID(token string, now time.Time) (kernel.ID, error)
}

func decode(w http.ResponseWriter, r *http.Request, into any) bool {
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(into); err != nil {
		WriteError(w, r, kernel.ErrInvalidInput)
		return false
	}
	return true
}

func (s Server) auth(w http.ResponseWriter, r *http.Request) (*authapp.Service, bool) {
	if s.Auth == nil {
		WriteError(w, r, kernel.ErrNotFound)
		return nil, false
	}
	return s.Auth, true
}

func writeTokens(w http.ResponseWriter, t authapp.Tokens) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(apigen.AuthTokens{
		UserId:          openapi_types.UUID(t.UserID),
		AccessToken:     t.AccessToken,
		AccessExpiresAt: t.AccessExpiresAt,
		RefreshToken:    t.RefreshToken,
	})
}

func (s Server) RequestLoginCode(w http.ResponseWriter, r *http.Request) {
	service, ok := s.auth(w, r)
	var body apigen.LoginCodeRequest
	if !ok || !decode(w, r, &body) {
		return
	}
	if err := service.RequestCode(r.Context(), body.Email); err != nil {
		WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusAccepted)
}

func (s Server) VerifyLoginCode(w http.ResponseWriter, r *http.Request) {
	service, ok := s.auth(w, r)
	var body apigen.VerifyCodeRequest
	if !ok || !decode(w, r, &body) {
		return
	}
	device := ""
	if body.Device != nil {
		device = strings.ToValidUTF8(*body.Device, "")
		if runes := []rune(device); len(runes) > maxDevice {
			device = string(runes[:maxDevice])
		}
	}
	tokens, err := service.VerifyCode(r.Context(), body.Email, body.Code, device)
	if err != nil {
		WriteError(w, r, err)
		return
	}
	writeTokens(w, tokens)
}

func (s Server) RefreshSession(w http.ResponseWriter, r *http.Request) {
	service, ok := s.auth(w, r)
	var body apigen.RefreshRequest
	if !ok || !decode(w, r, &body) {
		return
	}
	tokens, err := service.Refresh(r.Context(), body.RefreshToken)
	if err != nil {
		WriteError(w, r, err)
		return
	}
	writeTokens(w, tokens)
}

func (s Server) SignOut(w http.ResponseWriter, r *http.Request) {
	service, ok := s.auth(w, r)
	var body apigen.RefreshRequest
	if !ok || !decode(w, r, &body) {
		return
	}
	if err := service.SignOut(r.Context(), body.RefreshToken); err != nil {
		WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func Bearer(verifier TokenVerifier, clock kernel.Clock) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			token, found := strings.CutPrefix(r.Header.Get("Authorization"), bearerPrefix)
			if verifier == nil || !found {
				next.ServeHTTP(w, r)
				return
			}
			id, err := verifier.UserID(token, clock.Now())
			if err != nil {
				WriteError(w, r, kernel.ErrUnauthorized)
				return
			}
			next.ServeHTTP(w, r.WithContext(WithUserID(r.Context(), id)))
		})
	}
}

func AuthRateLimit(clock kernel.Clock) func(http.Handler) http.Handler {
	var mu sync.Mutex
	var start time.Time
	counts := map[string]int{}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !strings.HasPrefix(r.URL.Path, authPathPrefix) {
				next.ServeHTTP(w, r)
				return
			}
			host, _, err := net.SplitHostPort(r.RemoteAddr)
			if err != nil {
				host = r.RemoteAddr
			}
			mu.Lock()
			if now := clock.Now(); now.Sub(start) >= authWindow {
				start = now
				clear(counts)
			}
			counts[host]++
			blocked := counts[host] > authPerWindow
			mu.Unlock()
			if blocked {
				WriteError(w, r, authapp.ErrTooSoon)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
