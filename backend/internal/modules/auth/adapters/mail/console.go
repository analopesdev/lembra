package mail

import (
	"context"
	"log/slog"
)

type Console struct{ Logger *slog.Logger }

func (c Console) SendLoginCode(_ context.Context, email, code string) error {
	c.Logger.Info("código de acesso (somente ambiente local)", "email", email, "code", code)
	return nil
}
