# Patch Notes

## Patch 1 - Strong JWT Secret

Changed the JWT signing secret from a hard-coded common word to `process.env.JWT_SECRET`, with a random 32-byte fallback for local development. The project includes `.env.example` to show the expected variable name, while `.env` is ignored by Git.

Verification: a token forged with the old `secret` value now receives `401` from `/admin/dashboard`.

## Patch 2 - Token Expiry

Changed `/login` so issued JWTs include `{ expiresIn: '1h' }`. This adds an `exp` claim and lets `jsonwebtoken.verify()` reject expired tokens automatically.

Verification: the test suite confirms new tokens include `exp`, then sends an already expired token to `/profile` and receives `401`.

## Patch 3 - Trust Verified Claims

Changed `/validate` so it uses the verified JWT payload to determine the user identity. The route no longer trusts `req.body.user_id`.

Verification: a valid student token sent with `{"user_id": 2}` still returns the student identity instead of admin.
