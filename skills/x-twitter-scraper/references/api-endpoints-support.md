# Xquik REST API endpoints for support

### Create ticket

```
POST /support/tickets
```

The body is `{ "subject": "...", "body": "..." }`.

A `201` response is `{ id, subject, status, createdAt }`.

### List tickets

```
GET /support/tickets
```

Returns all tickets for the authenticated user.

### Get ticket

```
GET /support/tickets/{id}
```

Returns ticket with messages.

### Update ticket

```
PATCH /support/tickets/{id}
```

Update ticket status.

### Reply to ticket

```
POST /support/tickets/{id}/messages
```

The body is `{ "body": "..." }`.

Add a message to an existing ticket.

---
