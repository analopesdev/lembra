package security

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/domain"
)

const (
	MinSecretLen = 32
	issuer       = "lembra"
)

type Security struct{ secret []byte }

func New(secret string) (*Security, error) {
	if len(secret) < MinSecretLen {
		return nil, errors.New("security: segredo com menos de 32 caracteres")
	}
	return &Security{secret: []byte(secret)}, nil
}

func (s *Security) NewCode() (string, error) {
	limit := big.NewInt(1)
	for range domain.CodeDigits {
		limit.Mul(limit, big.NewInt(10))
	}
	n, err := rand.Int(rand.Reader, limit)
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%0*d", domain.CodeDigits, n), nil
}

func (s *Security) NewRefreshToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

func (s *Security) Hash(value string) string {
	mac := hmac.New(sha256.New, s.secret)
	mac.Write([]byte(value))
	return hex.EncodeToString(mac.Sum(nil))
}

func (s *Security) Matches(value, hash string) bool {
	return hmac.Equal([]byte(s.Hash(value)), []byte(hash))
}

type claims struct {
	SessionID string `json:"sid"`
	jwt.RegisteredClaims
}

func (s *Security) Issue(userID, sessionID kernel.ID, at time.Time, ttl time.Duration) (string, error) {
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims{
		SessionID: sessionID.String(),
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    issuer,
			Subject:   userID.String(),
			IssuedAt:  jwt.NewNumericDate(at),
			ExpiresAt: jwt.NewNumericDate(at.Add(ttl)),
		},
	}).SignedString(s.secret)
}

func (s *Security) UserID(token string, now time.Time) (kernel.ID, error) {
	var c claims
	_, err := jwt.ParseWithClaims(token, &c,
		func(*jwt.Token) (any, error) { return s.secret, nil },
		jwt.WithValidMethods([]string{"HS256"}),
		jwt.WithIssuer(issuer),
		jwt.WithExpirationRequired(),
		jwt.WithTimeFunc(func() time.Time { return now }),
	)
	if err != nil {
		return kernel.ID{}, kernel.ErrUnauthorized
	}
	id, err := kernel.ParseID(c.Subject)
	if err != nil {
		return kernel.ID{}, kernel.ErrUnauthorized
	}
	return id, nil
}
