# Xquik REST API endpoints for API keys

Session auth only. These endpoints do not accept API key auth.
Manage API keys at [dashboard.xquik.com/en/api-keys](https://dashboard.xquik.com/en/api-keys).

### Create API key

```
POST /api-keys
```

The optional body is `{ "name": "My Key" }`.

The response returns `fullKey` (shown only once), `prefix`, `name`, `id`, `createdAt`.

### List API keys

```
GET /api-keys
```

Returns all keys with `id`, `name`, `prefix`, `isActive`, `createdAt`, `lastUsedAt`. Full key is never exposed.

### Revoke API key

```
delete request to `/api-keys/{id}`
```

Permanent and irreversible. The key stops working immediately.

---
