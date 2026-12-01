package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/analopesdev/lembra/backend/internal/kernel"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/adapters/postgres/db"
	"github.com/analopesdev/lembra/backend/internal/modules/auth/domain"
)

type Repo struct {
	pool *pgxpool.Pool
	q    *db.Queries
}

func New(pool *pgxpool.Pool) *Repo { return &Repo{pool: pool, q: db.New(pool)} }

func notFound(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return kernel.ErrNotFound
	}
	return err
}

func (r *Repo) Latest(ctx context.Context, email string) (domain.LoginCode, error) {
	row, err := r.q.LatestCode(ctx, email)
	if err != nil {
		return domain.LoginCode{}, notFound(err)
	}
	return domain.LoginCode{
		Email:     row.Email,
		Hash:      row.CodeHash,
		CreatedAt: row.CreatedAt,
		ExpiresAt: row.ExpiresAt,
		Tries:     int(row.Tries),
		UsedAt:    row.UsedAt,
	}, nil
}

func (r *Repo) Replace(ctx context.Context, c domain.LoginCode) error {
	return r.q.ReplaceCode(ctx, db.ReplaceCodeParams{
		Email: c.Email, CodeHash: c.Hash, CreatedAt: c.CreatedAt, ExpiresAt: c.ExpiresAt,
	})
}

func (r *Repo) AddTry(ctx context.Context, email string) (int, error) {
	tries, err := r.q.AddTry(ctx, email)
	return int(tries), notFound(err)
}

func (r *Repo) MarkUsed(ctx context.Context, email string, at time.Time) (bool, error) {
	n, err := r.q.MarkCodeUsed(ctx, db.MarkCodeUsedParams{Email: email, UsedAt: &at})
	return n == 1, err
}

func (r *Repo) FindOrCreate(ctx context.Context, u domain.User, at time.Time) (domain.User, error) {
	row, err := r.q.UpsertUser(ctx, db.UpsertUserParams{ID: u.ID, Email: u.Email, At: at, Name: u.Name})
	if err != nil {
		return domain.User{}, err
	}
	return domain.User{ID: row.ID, Email: u.Email, Name: row.Name}, nil
}

func (r *Repo) ByID(ctx context.Context, id kernel.ID) (domain.User, error) {
	row, err := r.q.UserByID(ctx, id)
	if err != nil {
		return domain.User{}, notFound(err)
	}
	return domain.User{ID: id, Email: row.Email, Name: row.Name}, nil
}

func create(ctx context.Context, q *db.Queries, s domain.Session) error {
	return q.CreateSession(ctx, db.CreateSessionParams{
		ID: s.ID, FamilyID: s.FamilyID, UserID: s.UserID, TokenHash: s.TokenHash,
		Device: s.Device, CreatedAt: s.CreatedAt, ExpiresAt: s.ExpiresAt,
	})
}

func (r *Repo) Create(ctx context.Context, s domain.Session) error { return create(ctx, r.q, s) }

func (r *Repo) ByTokenHash(ctx context.Context, hash string) (domain.Session, error) {
	row, err := r.q.SessionByTokenHash(ctx, hash)
	if err != nil {
		return domain.Session{}, notFound(err)
	}
	return domain.Session{
		ID: row.ID, FamilyID: row.FamilyID, UserID: row.UserID, TokenHash: row.TokenHash,
		Device: row.Device, CreatedAt: row.CreatedAt, ExpiresAt: row.ExpiresAt,
		RotatedAt: row.RotatedAt, RevokedAt: row.RevokedAt,
	}, nil
}

func (r *Repo) Rotate(ctx context.Context, oldID kernel.ID, next domain.Session, at time.Time) (bool, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return false, fmt.Errorf("postgres: transação: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	q := r.q.WithTx(tx)
	n, err := q.MarkSessionRotated(ctx, db.MarkSessionRotatedParams{ID: oldID, RotatedAt: &at})
	if err != nil || n != 1 {
		return false, err
	}
	if err := create(ctx, q, next); err != nil {
		return false, err
	}
	return true, tx.Commit(ctx)
}

func (r *Repo) RevokeFamily(ctx context.Context, familyID kernel.ID, at time.Time) error {
	return r.q.RevokeFamily(ctx, db.RevokeFamilyParams{FamilyID: familyID, RevokedAt: &at})
}
