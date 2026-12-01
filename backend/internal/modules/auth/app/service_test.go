package app

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/domain"
	"github.com/google/uuid"
)

type fake struct {
	codes    map[string]domain.LoginCode
	users    map[string]domain.User
	sessions map[kernel.ID]domain.Session
	sent     []string
	n        int
}

func (f *fake) Latest(_ context.Context, e string) (domain.LoginCode, error) {
	c, ok := f.codes[e]
	if !ok {
		return c, kernel.ErrNotFound
	}
	return c, nil
}
func (f *fake) Replace(_ context.Context, c domain.LoginCode) error { f.codes[c.Email] = c; return nil }
func (f *fake) AddTry(_ context.Context, e string) (int, error) {
	c := f.codes[e]
	c.Tries++
	f.codes[e] = c
	return c.Tries, nil
}
func (f *fake) MarkUsed(_ context.Context, e string, at time.Time) (bool, error) {
	c := f.codes[e]
	if c.UsedAt != nil {
		return false, nil
	}
	c.UsedAt = &at
	f.codes[e] = c
	return true, nil
}
func (f *fake) FindOrCreate(_ context.Context, u domain.User, _ time.Time) (domain.User, error) {
	if got, ok := f.users[u.Email]; ok {
		return got, nil
	}
	f.users[u.Email] = u
	return u, nil
}
func (f *fake) ByID(_ context.Context, id kernel.ID) (domain.User, error) {
	for _, u := range f.users {
		if u.ID == id {
			return u, nil
		}
	}
	return domain.User{}, kernel.ErrNotFound
}
func (f *fake) Create(_ context.Context, s domain.Session) error { f.sessions[s.ID] = s; return nil }
func (f *fake) ByTokenHash(_ context.Context, h string) (domain.Session, error) {
	for _, s := range f.sessions {
		if s.TokenHash == h {
			return s, nil
		}
	}
	return domain.Session{}, kernel.ErrNotFound
}
func (f *fake) Rotate(ctx context.Context, old kernel.ID, next domain.Session, at time.Time) (bool, error) {
	s := f.sessions[old]
	if s.RotatedAt != nil {
		return false, nil
	}
	s.RotatedAt = &at
	f.sessions[old] = s
	return true, f.Create(ctx, next)
}
func (f *fake) RevokeFamily(_ context.Context, family kernel.ID, at time.Time) error {
	for id, s := range f.sessions {
		if s.FamilyID == family {
			s.RevokedAt = &at
			f.sessions[id] = s
		}
	}
	return nil
}
func (f *fake) SendLoginCode(_ context.Context, _, code string) error {
	f.sent = append(f.sent, code)
	return nil
}
func (f *fake) NewCode() (string, error) { f.n++; return fmt.Sprintf("%06d", f.n), nil }
func (f *fake) NewRefreshToken() (string, error) {
	f.n++
	return fmt.Sprintf("refresh-%d", f.n), nil
}
func (f *fake) Hash(v string) string     { return "h(" + v + ")" }
func (f *fake) Matches(v, h string) bool { return f.Hash(v) == h }
func (f *fake) Issue(u, s kernel.ID, _ time.Time, _ time.Duration) (string, error) {
	return u.String() + "." + s.String(), nil
}
func (f *fake) NewID() kernel.ID { return uuid.New() }

func setup() (*Service, *fake, *kernel.FakeClock) {
	f := &fake{codes: map[string]domain.LoginCode{}, users: map[string]domain.User{}, sessions: map[kernel.ID]domain.Session{}}
	clock := kernel.NewFakeClock(time.Date(2026, 3, 10, 10, 0, 0, 0, time.UTC))
	return New(Deps{IDs: f, Clock: clock, Codes: f, Users: f, Sessions: f, Mailer: f, Secrets: f, Tokens: f}), f, clock
}

var ctx = context.Background()

func login(t *testing.T, s *Service, f *fake) Tokens {
	t.Helper()
	if err := s.RequestCode(ctx, "Ana@Email.com"); err != nil {
		t.Fatal(err)
	}
	tokens, err := s.VerifyCode(ctx, "ana@email.com", f.sent[len(f.sent)-1], "celular", "Ana")
	if err != nil {
		t.Fatal(err)
	}
	return tokens
}

func wantUnauthorized(t *testing.T, err error) {
	t.Helper()
	if !errors.Is(err, kernel.ErrUnauthorized) {
		t.Fatalf("esperava não autorizado, veio %v", err)
	}
}

func TestLoginCreatesUserOnceAndCodeIsSingleUse(t *testing.T) {
	s, f, clock := setup()
	first := login(t, s, f)
	_, err := s.VerifyCode(ctx, "ana@email.com", f.sent[0], "outro", "")
	wantUnauthorized(t, err)
	clock.Advance(domain.CodeResendWait)
	second := login(t, s, f)
	if first.User.ID != second.User.ID || len(f.users) != 1 {
		t.Fatal("o mesmo e-mail é o mesmo usuário")
	}
}

func TestResendWaitAndExpiry(t *testing.T) {
	s, f, clock := setup()
	if err := s.RequestCode(ctx, "a@b.com"); err != nil {
		t.Fatal(err)
	}
	if err := s.RequestCode(ctx, "a@b.com"); !errors.Is(err, ErrTooSoon) {
		t.Fatalf("reenvio imediato: %v", err)
	}
	clock.Advance(domain.CodeTTL)
	_, err := s.VerifyCode(ctx, "a@b.com", f.sent[0], "", "")
	wantUnauthorized(t, err)
}

func TestTooManyWrongTriesBurnTheCode(t *testing.T) {
	s, f, _ := setup()
	if err := s.RequestCode(ctx, "a@b.com"); err != nil {
		t.Fatal(err)
	}
	for range domain.CodeMaxTries {
		_, err := s.VerifyCode(ctx, "a@b.com", "999999", "", "")
		wantUnauthorized(t, err)
	}
	_, err := s.VerifyCode(ctx, "a@b.com", f.sent[0], "", "")
	wantUnauthorized(t, err)
}

func TestRefreshRotatesAndReuseRevokesTheFamily(t *testing.T) {
	s, f, _ := setup()
	first := login(t, s, f)
	second, err := s.Refresh(ctx, first.RefreshToken)
	if err != nil || second.RefreshToken == first.RefreshToken {
		t.Fatalf("rotação: %v", err)
	}
	_, err = s.Refresh(ctx, first.RefreshToken)
	wantUnauthorized(t, err)
	_, err = s.Refresh(ctx, second.RefreshToken)
	wantUnauthorized(t, err)
}

func TestSignOutRevokesAndUnknownTokensAreRejected(t *testing.T) {
	s, f, _ := setup()
	tokens := login(t, s, f)
	if err := s.SignOut(ctx, tokens.RefreshToken); err != nil {
		t.Fatal(err)
	}
	_, err := s.Refresh(ctx, tokens.RefreshToken)
	wantUnauthorized(t, err)
	_, err = s.Refresh(ctx, "inexistente")
	wantUnauthorized(t, err)
	if err := s.SignOut(ctx, "inexistente"); err != nil {
		t.Fatal(err)
	}
}
