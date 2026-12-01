package security

import (
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestSecretsAndTokens(t *testing.T) {
	if _, err := New("curto"); err == nil {
		t.Fatal("segredo curto deve ser recusado")
	}
	s, _ := New(strings.Repeat("a", MinSecretLen))
	other, _ := New(strings.Repeat("b", MinSecretLen))
	code, err := s.NewCode()
	if err != nil || !regexp.MustCompile(`^\d{6}$`).MatchString(code) {
		t.Fatalf("código %q %v", code, err)
	}
	if !s.Matches("x", s.Hash("x")) || s.Matches("y", s.Hash("x")) || other.Matches("x", s.Hash("x")) {
		t.Fatal("hash com chave")
	}
	now := time.Date(2026, 3, 10, 10, 0, 0, 0, time.UTC)
	user := uuid.New()
	token, err := s.Issue(user, uuid.New(), now, 15*time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	if got, err := s.UserID(token, now.Add(14*time.Minute)); err != nil || got != user {
		t.Fatalf("válido: %v", err)
	}
	if _, err := s.UserID(token, now.Add(16*time.Minute)); err == nil {
		t.Fatal("expirado deve falhar")
	}
	if _, err := other.UserID(token, now); err == nil {
		t.Fatal("outra chave deve falhar")
	}
	none := "eyJhbGciOiJub25lIn0.eyJpc3MiOiJsZW1icmEifQ."
	if _, err := s.UserID(none, now); err == nil {
		t.Fatal("alg none deve falhar")
	}
}
