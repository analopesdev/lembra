package domain

import (
	"fmt"
	"strings"
	"time"

	"github.com/analopesdev/lembra/backend/internal/kernel"
)

const (
	CodeDigits     = 6
	CodeTTL        = 10 * time.Minute
	CodeMaxTries   = 5
	CodeResendWait = time.Minute
	AccessTTL      = 15 * time.Minute
	RefreshTTL     = 60 * 24 * time.Hour
)

func ParseEmail(raw string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(raw))
	local, host, ok := strings.Cut(email, "@")
	if !ok || local == "" || len(email) > 254 || strings.ContainsAny(email, " \t\r\n<>,;") ||
		strings.Contains(host, "@") || !strings.Contains(host, ".") ||
		strings.HasPrefix(host, ".") || strings.HasSuffix(host, ".") {
		return "", fmt.Errorf("%w: e-mail inválido", kernel.ErrInvalidInput)
	}
	return email, nil
}

type LoginCode struct {
	Email     string
	Hash      string
	ExpiresAt time.Time
	CreatedAt time.Time
	Tries     int
	UsedAt    *time.Time
}

func (c LoginCode) CanResend(now time.Time) bool {
	return now.Sub(c.CreatedAt) >= CodeResendWait
}

func (c LoginCode) Usable(now time.Time) bool {
	return c.UsedAt == nil && c.Tries < CodeMaxTries && now.Before(c.ExpiresAt)
}

type Session struct {
	ID        kernel.ID
	FamilyID  kernel.ID
	UserID    kernel.ID
	TokenHash string
	Device    string
	CreatedAt time.Time
	ExpiresAt time.Time
	RotatedAt *time.Time
	RevokedAt *time.Time
}

type RefreshDecision int

const (
	RefreshRotate RefreshDecision = iota
	RefreshReject
	RefreshReuseDetected
)

func (s Session) Refresh(now time.Time) RefreshDecision {
	switch {
	case s.RevokedAt != nil || !now.Before(s.ExpiresAt):
		return RefreshReject
	case s.RotatedAt != nil:
		return RefreshReuseDetected
	default:
		return RefreshRotate
	}
}

const MaxNameRunes = 60

type User struct {
	ID    kernel.ID
	Email string
	Name  string
}

func CleanName(raw string) string {
	name := strings.Join(strings.Fields(strings.ToValidUTF8(raw, "")), " ")
	if runes := []rune(name); len(runes) > MaxNameRunes {
		return string(runes[:MaxNameRunes])
	}
	return name
}
