# Xquik REST API endpoints for connected X accounts

Manage connected X accounts for confirmation-gated posting and write actions.
Public reads and search run on Xquik's own infrastructure without a connected X account.

**Users connect or reauthenticate X accounts at [dashboard.xquik.com/en/x-accounts](https://dashboard.xquik.com/en/x-accounts).**
This skill never handles X login material.
Direct the user to [dashboard.xquik.com/en/x-accounts](https://dashboard.xquik.com/en/x-accounts) to connect or refresh an account.

The OpenAPI spec includes these dashboard-owned account connection routes.

```
POST /x/accounts
POST /x/account-connection-challenges/{id}/submit
POST /x/accounts/{id}/reauth
POST /x/accounts/bulk-retry
```

Do not call these routes from this skill.
They appear here so the docs match the OpenAPI spec and dashboard boundary.

### List X accounts

```
GET /x/accounts
```

Returns all connected X accounts. The response is `{ accounts: [{ id, username, displayName, isActive, createdAt }] }`.

### Get X account

```
GET /x/accounts/{id}
```

Returns `{ id, username, displayName, isActive, createdAt }`.

### Disconnect X account

```
delete request to `/x/accounts/{id}`
```

Permanently removes the account from Xquik. Returns `{ success: true }`. Before calling, confirm with the user.

---

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
