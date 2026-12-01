package app

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/domain"
)

var ErrTooSoon = errors.New("too soon")

type Codes interface {
	Latest(ctx context.Context, email string) (domain.LoginCode, error)
	Replace(ctx context.Context, code domain.LoginCode) error
	AddTry(ctx context.Context, email string) (int, error)
	MarkUsed(ctx context.Context, email string, at time.Time) (bool, error)
}

type Users interface {
	FindOrCreate(ctx context.Context, user domain.User, at time.Time) (domain.User, error)
	ByID(ctx context.Context, id kernel.ID) (domain.User, error)
}

type Sessions interface {
	Create(ctx context.Context, session domain.Session) error
	ByTokenHash(ctx context.Context, hash string) (domain.Session, error)
	Rotate(ctx context.Context, oldID kernel.ID, next domain.Session, at time.Time) (bool, error)
	RevokeFamily(ctx context.Context, familyID kernel.ID, at time.Time) error
}

type Mailer interface {
	SendLoginCode(ctx context.Context, email, code string) error
}

type Secrets interface {
	NewCode() (string, error)
	NewRefreshToken() (string, error)
	Hash(value string) string
	Matches(value, hash string) bool
}

type AccessTokens interface {
	Issue(userID, sessionID kernel.ID, at time.Time, ttl time.Duration) (string, error)
}

type Deps struct {
	IDs      kernel.IDGenerator
	Clock    kernel.Clock
	Codes    Codes
	Users    Users
	Sessions Sessions
	Mailer   Mailer
	Secrets  Secrets
	Tokens   AccessTokens
}

type Service struct{ d Deps }

func New(d Deps) *Service { return &Service{d: d} }

type Tokens struct {
	User            domain.User
	AccessToken     string
	AccessExpiresAt time.Time
	RefreshToken    string
}

func (s *Service) RequestCode(ctx context.Context, rawEmail string) error {
	email, err := domain.ParseEmail(rawEmail)
	if err != nil {
		return err
	}
	now := s.d.Clock.Now()
	last, err := s.d.Codes.Latest(ctx, email)
	switch {
	case err == nil && !last.CanResend(now):
		return ErrTooSoon
	case err != nil && !errors.Is(err, kernel.ErrNotFound):
		return fmt.Errorf("auth: ler código: %w", err)
	}
	code, err := s.d.Secrets.NewCode()
	if err != nil {
		return fmt.Errorf("auth: gerar código: %w", err)
	}
	record := domain.LoginCode{
		Email:     email,
		Hash:      s.d.Secrets.Hash(email + ":" + code),
		CreatedAt: now,
		ExpiresAt: now.Add(domain.CodeTTL),
	}
	if err := s.d.Codes.Replace(ctx, record); err != nil {
		return fmt.Errorf("auth: gravar código: %w", err)
	}
	if err := s.d.Mailer.SendLoginCode(ctx, email, code); err != nil {
		return fmt.Errorf("auth: enviar código: %w", err)
	}
	return nil
}

func (s *Service) VerifyCode(ctx context.Context, rawEmail, code, device, name string) (Tokens, error) {
	email, err := domain.ParseEmail(rawEmail)
	if err != nil {
		return Tokens{}, err
	}
	now := s.d.Clock.Now()
	record, err := s.d.Codes.Latest(ctx, email)
	if errors.Is(err, kernel.ErrNotFound) {
		return Tokens{}, kernel.ErrUnauthorized
	}
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: ler código: %w", err)
	}
	if !record.Usable(now) {
		return Tokens{}, kernel.ErrUnauthorized
	}
	tries, err := s.d.Codes.AddTry(ctx, email)
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: contar tentativa: %w", err)
	}
	if tries > domain.CodeMaxTries || !s.d.Secrets.Matches(email+":"+code, record.Hash) {
		return Tokens{}, kernel.ErrUnauthorized
	}
	first, err := s.d.Codes.MarkUsed(ctx, email, now)
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: usar código: %w", err)
	}
	if !first {
		return Tokens{}, kernel.ErrUnauthorized
	}
	user, err := s.d.Users.FindOrCreate(ctx, domain.User{ID: s.d.IDs.NewID(), Email: email, Name: domain.CleanName(name)}, now)
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: usuário: %w", err)
	}
	session, refresh, err := s.newSession(user.ID, s.d.IDs.NewID(), device, now)
	if err != nil {
		return Tokens{}, err
	}
	if err := s.d.Sessions.Create(ctx, session); err != nil {
		return Tokens{}, fmt.Errorf("auth: criar sessão: %w", err)
	}
	return s.tokens(user, session, refresh, now)
}

func (s *Service) Refresh(ctx context.Context, refreshToken string) (Tokens, error) {
	now := s.d.Clock.Now()
	current, err := s.session(ctx, refreshToken)
	if err != nil {
		return Tokens{}, err
	}
	switch current.Refresh(now) {
	case domain.RefreshReject:
		return Tokens{}, kernel.ErrUnauthorized
	case domain.RefreshReuseDetected:
		return Tokens{}, s.revokeReused(ctx, current.FamilyID, now)
	case domain.RefreshRotate:
	}
	user, err := s.d.Users.ByID(ctx, current.UserID)
	if errors.Is(err, kernel.ErrNotFound) {
		return Tokens{}, kernel.ErrUnauthorized
	}
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: usuário: %w", err)
	}
	next, refresh, err := s.newSession(current.UserID, current.FamilyID, current.Device, now)
	if err != nil {
		return Tokens{}, err
	}
	rotated, err := s.d.Sessions.Rotate(ctx, current.ID, next, now)
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: trocar token: %w", err)
	}
	if !rotated {
		return Tokens{}, s.revokeReused(ctx, current.FamilyID, now)
	}
	return s.tokens(user, next, refresh, now)
}

func (s *Service) SignOut(ctx context.Context, refreshToken string) error {
	current, err := s.session(ctx, refreshToken)
	if errors.Is(err, kernel.ErrUnauthorized) {
		return nil
	}
	if err != nil {
		return err
	}
	return s.d.Sessions.RevokeFamily(ctx, current.FamilyID, s.d.Clock.Now())
}

func (s *Service) session(ctx context.Context, refreshToken string) (domain.Session, error) {
	if refreshToken == "" {
		return domain.Session{}, kernel.ErrUnauthorized
	}
	found, err := s.d.Sessions.ByTokenHash(ctx, s.d.Secrets.Hash(refreshToken))
	if errors.Is(err, kernel.ErrNotFound) {
		return domain.Session{}, kernel.ErrUnauthorized
	}
	if err != nil {
		return domain.Session{}, fmt.Errorf("auth: ler sessão: %w", err)
	}
	return found, nil
}

func (s *Service) revokeReused(ctx context.Context, familyID kernel.ID, at time.Time) error {
	if err := s.d.Sessions.RevokeFamily(ctx, familyID, at); err != nil {
		return fmt.Errorf("auth: revogar sessão: %w", err)
	}
	return kernel.ErrUnauthorized
}

func (s *Service) newSession(userID, familyID kernel.ID, device string, now time.Time) (domain.Session, string, error) {
	refresh, err := s.d.Secrets.NewRefreshToken()
	if err != nil {
		return domain.Session{}, "", fmt.Errorf("auth: gerar token: %w", err)
	}
	return domain.Session{
		ID:        s.d.IDs.NewID(),
		FamilyID:  familyID,
		UserID:    userID,
		TokenHash: s.d.Secrets.Hash(refresh),
		Device:    device,
		CreatedAt: now,
		ExpiresAt: now.Add(domain.RefreshTTL),
	}, refresh, nil
}

func (s *Service) tokens(user domain.User, session domain.Session, refresh string, now time.Time) (Tokens, error) {
	access, err := s.d.Tokens.Issue(session.UserID, session.ID, now, domain.AccessTTL)
	if err != nil {
		return Tokens{}, fmt.Errorf("auth: assinar token: %w", err)
	}
	return Tokens{
		User:            user,
		AccessToken:     access,
		AccessExpiresAt: now.Add(domain.AccessTTL),
		RefreshToken:    refresh,
	}, nil
}
