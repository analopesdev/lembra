package httpx

import (
	"log/slog"
	"net/http"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	authapp "github.com/analopesdev/lembra/backend/internal/modules/auth/app"
	mediaapp "github.com/analopesdev/lembra/backend/internal/modules/media/app"
	"github.com/analopesdev/lembra/backend/internal/platform/apigen"
)

// NewHandler monta o roteador com os middlewares padrão.
func NewHandler(logger *slog.Logger, clock kernel.Clock, ids kernel.IDGenerator, media *mediaapp.Service, env, localUserID string, options ...Option) http.Handler {
	var o handlerOptions
	for _, apply := range options {
		apply(&o)
	}
	mux := http.NewServeMux()
	apigen.HandlerFromMux(Server{Media: media, Auth: o.auth, LocalDev: env == "local"}, mux)
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) { WriteError(w, r, kernel.ErrNotFound) })
	return Chain(mux, CORS(o.origins), RequestID(ids, logger), Recover, AccessLog(clock), LocalUser(env, localUserID), Bearer(o.verifier, clock), AuthRateLimit(clock))
}

type handlerOptions struct {
	auth     *authapp.Service
	verifier TokenVerifier
	origins  []string
}

type Option func(*handlerOptions)

func WithAuth(service *authapp.Service, verifier TokenVerifier) Option {
	return func(o *handlerOptions) { o.auth, o.verifier = service, verifier }
}

func WithOrigins(origins []string) Option {
	return func(o *handlerOptions) { o.origins = origins }
}
