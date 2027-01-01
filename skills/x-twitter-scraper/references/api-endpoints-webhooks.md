# Xquik REST API endpoints for webhooks

### Create webhook

```
POST /webhooks
```

The request body has this shape.

```json
{
  "url": "https://your-server.com/webhook",
  "eventTypes": ["tweet.new", "tweet.reply"]
}
```

**Response** includes a `secret` field (shown only once). Store it for signature verification.

### List webhooks

```
GET /webhooks
```

Returns all webhooks (up to 200). Secret is never exposed in list responses.

### Update webhook

```
PATCH /webhooks/{id}
```

The body is `{ "url": "...", "eventTypes": [...], "isActive": true|false }`. All fields are optional.

### Delete webhook

```
delete request to `/webhooks/{id}`
```

Deactivates the webhook (`isActive: false`) and stops future deliveries while keeping past delivery records.

### Test webhook

```
POST /webhooks/{id}/test
```

Sends a `webhook.test` event to the webhook endpoint, HMAC-signed with the webhook's secret. Returns success or failure status with HTTP response details.

Xquik delivers this payload to your endpoint.

```json
{
  "eventType": "webhook.test",
  "data": {
    "message": "Test delivery from Xquik"
  },
  "timestamp": "2026-02-27T12:00:00.000Z"
}
```

The delivery includes the `X-Xquik-Timestamp`, `X-Xquik-Nonce`, and `X-Xquik-Signature` headers, identical to production deliveries.

Returns `400 webhook_inactive` if the webhook is disabled. Reactivate via `PATCH /webhooks/{id}` before testing.

### List deliveries

```
GET /webhooks/{id}/deliveries
```

View delivery attempts and statuses for a webhook. Statuses are `pending`, `delivered`, `failed` and `exhausted`.

### Replay deliveries

```
POST /webhooks/{id}/replay
```

Replay past deliveries for an active signed HTTPS webhook within a 30-day window (`client.webhooks.replay`).

The request body takes these fields.

| Field        | Type     | Required | Description                                                       |
| ------------ | -------- | -------- | ----------------------------------------------------------------- |
| `from`       | string   | Yes      | Inclusive ISO 8601 start timestamp matching original `occurredAt` |
| `to`         | string   | Yes      | Exclusive ISO 8601 end timestamp matching original `occurredAt`   |
| `status`     | string   | Yes      | `exhausted`, `delivered`, or `all`                                |
| `eventTypes` | string[] | No       | Optional account, keyword, or post monitor event types to replay  |

Returns `{ "queued": <number> }`. Replayed deliveries keep the original delivery ID, restart attempt counts, send oldest first, and include `replay: true` with the original `occurredAt` in the signed payload.

---
