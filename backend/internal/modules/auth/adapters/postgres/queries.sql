-- name: LatestCode :one
SELECT * FROM login_codes WHERE email = $1;

-- name: ReplaceCode :exec
INSERT INTO login_codes (email, code_hash, created_at, expires_at, tries, used_at)
VALUES ($1, $2, $3, $4, 0, NULL)
ON CONFLICT (email) DO UPDATE
SET code_hash = excluded.code_hash, created_at = excluded.created_at,
    expires_at = excluded.expires_at, tries = 0, used_at = NULL;

-- name: AddTry :one
UPDATE login_codes SET tries = tries + 1 WHERE email = $1 RETURNING tries;

-- name: MarkCodeUsed :execrows
UPDATE login_codes SET used_at = $2 WHERE email = $1 AND used_at IS NULL;

-- name: UpsertUser :one
INSERT INTO users (id, email, created_at, updated_at, name)
VALUES (sqlc.arg(id), sqlc.arg(email), sqlc.arg(at), sqlc.arg(at), sqlc.arg(name))
ON CONFLICT (email) WHERE deleted_at IS NULL DO UPDATE
SET updated_at = excluded.updated_at,
    name = CASE WHEN users.name = '' THEN excluded.name ELSE users.name END
RETURNING id, name;

-- name: UserByID :one
SELECT email, name FROM users WHERE id = $1 AND deleted_at IS NULL;

-- name: CreateSession :exec
INSERT INTO sessions (id, family_id, user_id, token_hash, device, created_at, expires_at)
VALUES ($1, $2, $3, $4, $5, $6, $7);

-- name: SessionByTokenHash :one
SELECT * FROM sessions WHERE token_hash = $1;

-- name: MarkSessionRotated :execrows
UPDATE sessions SET rotated_at = $2 WHERE id = $1 AND rotated_at IS NULL AND revoked_at IS NULL;

-- name: RevokeFamily :exec
UPDATE sessions SET revoked_at = $2 WHERE family_id = $1 AND revoked_at IS NULL;
