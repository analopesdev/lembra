package domain

import (
	"strings"
	"testing"
	"time"
)

func TestParseEmail(t *testing.T) {
	cases := []struct {
		in, want string
		ok       bool
	}{
		{"  Ana@Email.COM ", "ana@email.com", true},
		{"a+tag@sub.dominio.com.br", "a+tag@sub.dominio.com.br", true},
		{"", "", false},
		{"sem-arroba.com", "", false},
		{"@dominio.com", "", false},
		{"a@dominio", "", false},
		{"a@@dominio.com", "", false},
		{"a b@dominio.com", "", false},
		{"a@dominio.com\r\nBcc: x@y.com", "", false},
		{"a@.com", "", false},
		{strings.Repeat("a", 250) + "@x.com", "", false},
	}
	for _, c := range cases {
		got, err := ParseEmail(c.in)
		if (err == nil) != c.ok || got != c.want {
			t.Errorf("ParseEmail(%q) = %q, %v", c.in, got, err)
		}
	}
}

func TestLoginCode(t *testing.T) {
	t0 := time.Date(2026, 3, 10, 10, 0, 0, 0, time.UTC)
	base := LoginCode{CreatedAt: t0, ExpiresAt: t0.Add(CodeTTL)}
	used := base
	used.UsedAt = &t0
	tried := base
	tried.Tries = CodeMaxTries
	cases := []struct {
		name string
		code LoginCode
		now  time.Time
		want bool
	}{
		{"novo", base, t0, true},
		{"quase expirando", base, t0.Add(CodeTTL - time.Second), true},
		{"expirado", base, t0.Add(CodeTTL), false},
		{"já usado", used, t0, false},
		{"tentativas esgotadas", tried, t0, false},
	}
	for _, c := range cases {
		if got := c.code.Usable(c.now); got != c.want {
			t.Errorf("%s: Usable = %v", c.name, got)
		}
	}
	if base.CanResend(t0.Add(CodeResendWait-time.Second)) || !base.CanResend(t0.Add(CodeResendWait)) {
		t.Error("intervalo de reenvio")
	}
}

func TestSessionRefresh(t *testing.T) {
	t0 := time.Date(2026, 3, 10, 10, 0, 0, 0, time.UTC)
	base := Session{ExpiresAt: t0.Add(RefreshTTL)}
	rotated := base
	rotated.RotatedAt = &t0
	revoked := rotated
	revoked.RevokedAt = &t0
	cases := []struct {
		name string
		s    Session
		now  time.Time
		want RefreshDecision
	}{
		{"válida", base, t0, RefreshRotate},
		{"expirada", base, t0.Add(RefreshTTL), RefreshReject},
		{"token já trocado", rotated, t0, RefreshReuseDetected},
		{"revogada", revoked, t0, RefreshReject},
	}
	for _, c := range cases {
		if got := c.s.Refresh(c.now); got != c.want {
			t.Errorf("%s: %v", c.name, got)
		}
	}
}

func TestCleanName(t *testing.T) {
	if got := CleanName("  Ana   Lopes \n"); got != "Ana Lopes" {
		t.Errorf("espaços: %q", got)
	}
	if got := []rune(CleanName(strings.Repeat("é", 80))); len(got) != MaxNameRunes {
		t.Errorf("limite: %d", len(got))
	}
}
