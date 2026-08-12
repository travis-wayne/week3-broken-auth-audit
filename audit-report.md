# Broken Auth Audit Report

## Student Name
Name: Travis Wayne

## Lab Date
Wednesday, 12 August 2026

## Objective
Audit the broken authentication service, identify three authentication flaws, exploit each flaw before patching, and document the evidence.

---

## Flaw 1: Weak JWT Secret

**Location in code:**

`server.js` - `const JWT_SECRET = 'secret';`

**What the flaw is:**

The service uses the predictable secret `secret` to sign and verify JWTs.

**Why it is exploitable:**

An attacker can guess the secret, modify a token payload, re-sign the token as an administrator, and submit the forged token to the protected admin endpoint.

**Exploit command used:**

```powershell
curl.exe -s -X POST http://localhost:3002/login `
  -H "Content-Type: application/json" `
  -d '{"username":"student"}'

curl.exe -i -H "Authorization: Bearer FORGED_ADMIN_TOKEN" `
  http://localhost:3002/admin/dashboard
```

The forged token is created by changing the JWT role claim to `admin` and signing it with `secret`.

**Evidence screenshot:**

Paste or attach the screenshot showing the forged token being accepted by `/admin/dashboard`.

**Severity:**

High

**Planned patch:**

Replace the hard-coded secret with a strong value loaded from `JWT_SECRET` in `.env`, with a cryptographically random fallback for local development.

---

## Flaw 2: Missing Token Expiry

**Location in code:**

`server.js` - the `jwt.sign()` options object in `POST /login`.

**What the flaw is:**

Login tokens are issued without an `expiresIn` option, so they contain no expiry claim.

**Why it is exploitable:**

If a token is stolen, it remains valid indefinitely unless the signing secret is changed or the user is otherwise blocked.

**Exploit command used:**

```powershell
$login = curl.exe -s -X POST http://localhost:3002/login `
  -H "Content-Type: application/json" `
  -d '{"username":"student"}' | ConvertFrom-Json

$login.access_token
```

Decode the token at jwt.io or inspect it with Node.js and confirm that the payload has no `exp` claim.

**Evidence screenshot:**

Paste or attach the screenshot showing the decoded token without an `exp` claim.

**Severity:**

High

**Planned patch:**

Sign tokens with `{ expiresIn: '1h' }` and verify that an expired token is rejected by protected routes.

---

## Flaw 3: Logic Flaw in /validate Route

**Location in code:**

`server.js` - `POST /validate`, where the verified token payload is ignored and `req.body.user_id` is trusted.

**What the flaw is:**

The route verifies that the token is correctly signed, but then uses the user ID supplied in the request body to choose the returned identity.

**Why it is exploitable:**

A valid student token can be combined with `{"user_id":2}` to receive the admin identity, even though the token belongs to the student.

**Exploit command used:**

```powershell
curl.exe -i -X POST http://localhost:3002/validate `
  -H "Authorization: Bearer VALID_STUDENT_TOKEN" `
  -H "Content-Type: application/json" `
  -d '{"user_id":2}'
```

**Evidence screenshot:**

Paste or attach the screenshot showing a student token receiving the admin identity.

**Severity:**

Critical

**Planned patch:**

Use only the identity from the verified JWT payload (or the server-side user record associated with its `sub` claim). Ignore any client-supplied `user_id`.

