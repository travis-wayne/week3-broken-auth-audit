# Broken-auth server versions

These snapshots follow the Wednesday audit in order:

1. `server.v1-broken.js` - planted flaws: weak secret, no expiry, and body-trusted identity.
2. `server.v2-strong-secret.js` - fixes only the JWT secret.
3. `server.v3-expiry.js` - adds a one-hour token expiry.
4. `server.v4-final.js` - uses only the verified token identity in `/validate`.

The active `../server.js` remains Version 1 so the audit can be performed before applying the fixes.

To try a snapshot temporarily, copy it over `../server.js`, then run `pnpm start` from the parent folder.
