# Xquik REST API endpoints for support

Report bugs, unexpected results, missing fields, slow requests, or feature requests through MCP or `POST /api/v1/support/tickets` with a full-access Xquik API key.
Include the endpoint, MCP tool, or Actor, sanitized inputs, HTTP status, error code, and `x-request-id` response header.
Remove API keys, credentials, cookies, and private data first.

Send a random UUID v4 in the `Idempotency-Key` header for each ticket or reply, and reuse it only when retrying identical text and attachments.
Never log this value or include it in the message body. MCP sets this header automatically.

### Create ticket

```
POST /api/v1/support/tickets
```

The JSON body takes `subject` (1 to 500 characters) and `body` (1 to 10,000 characters), or multipart form data with up to 4 image or video attachments.

A `201` response (or `200` with `Idempotency-Replayed: true` on safe retry) returns `{ publicId, attachments }`.
Save `publicId` as `{id}` for status checks and replies.

### List tickets

```
GET /api/v1/support/tickets
```

Returns paginated tickets for the authenticated user (`{ tickets, hasMore, nextCursor }`), newest activity first.

### Get ticket

```
GET /api/v1/support/tickets/{id}
```

Returns the ticket with its message history (`{ publicId, subject, status, createdAt, updatedAt, messages }`).

### Update ticket

```
PATCH /api/v1/support/tickets/{id}
```

Update ticket status (`open`, `resolved`, or `closed`).

### Reply to ticket

```
POST /api/v1/support/tickets/{id}/messages
```

Send `{ "body": "..." }` (up to 10,000 characters) with a fresh UUID v4 `Idempotency-Key`, reused only on identical retries.

Returns `{ publicId, attachments }`.

---

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
