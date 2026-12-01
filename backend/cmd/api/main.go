// Command api sobe o servidor HTTP do Lembra (composition root).
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/mail"
	authpg "github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/postgres"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/security"
	authapp "github.com/analopesdev/lembra/backend/internal/modules/auth/app"
	mediaapp "github.com/analopesdev/lembra/backend/internal/modules/media/app"
	"github.com/analopesdev/lembra/backend/internal/platform/config"
	"github.com/analopesdev/lembra/backend/internal/platform/database"
	"github.com/analopesdev/lembra/backend/internal/platform/httpx"
	"github.com/analopesdev/lembra/backend/internal/platform/observ"
	"github.com/analopesdev/lembra/backend/internal/platform/storage"
)

func main() {
	if err := run(); err != nil {
		slog.Error("falha fatal", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.FromEnv()
	if err != nil {
		return err
	}
	logger := observ.NewLogger(os.Stdout, cfg.LogLevel)
	slog.SetDefault(logger)

	clock := kernel.SystemClock{}
	ids := kernel.UUIDv7Generator{}
	objects := storage.New(storage.Config{
		Endpoint:     cfg.S3Endpoint,
		Region:       cfg.S3Region,
		Bucket:       cfg.S3Bucket,
		AccessKey:    cfg.S3AccessKey,
		SecretKey:    cfg.S3SecretKey,
		UsePathStyle: cfg.S3PathStyle,
	})
	media := mediaapp.New(ids, clock, objects)
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	options := []httpx.Option{httpx.WithOrigins(cfg.WebOrigins)}
	option, closeAuth, err := newAuth(ctx, cfg, logger, clock, ids)
	if err != nil {
		logger.Warn("login desativado", "motivo", err)
	} else {
		defer closeAuth()
		options = append(options, option)
	}

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           httpx.NewHandler(logger, clock, ids, media, cfg.Env, cfg.LocalUserID, options...),
		ReadHeaderTimeout: 5 * time.Second,
	}

	errCh := make(chan error, 1)
	go func() {
		logger.Info("api iniciada", "addr", cfg.HTTPAddr, "env", cfg.Env)
		errCh <- srv.ListenAndServe()
	}()

	select {
	case err := <-errCh:
		if !errors.Is(err, http.ErrServerClosed) {
			return err
		}
	case <-ctx.Done():
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdownCtx)
	}
	return nil
}

func newAuth(ctx context.Context, cfg config.Config, logger *slog.Logger, clock kernel.Clock, ids kernel.IDGenerator) (httpx.Option, func(), error) {
	if cfg.Env != "local" {
		return nil, nil, errors.New("sem provedor de e-mail configurado")
	}
	secrets, err := security.New(cfg.AuthSecret)
	if err != nil {
		return nil, nil, err
	}
	connectCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	pool, err := database.Open(connectCtx, cfg.DatabaseURL)
	if err != nil {
		return nil, nil, err
	}
	if err := database.Migrate(ctx, pool); err != nil {
		pool.Close()
		return nil, nil, err
	}
	repo := authpg.New(pool)
	service := authapp.New(authapp.Deps{
		IDs: ids, Clock: clock, Codes: repo, Users: repo, Sessions: repo,
		Mailer: mail.Console{Logger: logger}, Secrets: secrets, Tokens: secrets,
	})
	return httpx.WithAuth(service, secrets), pool.Close, nil
}
