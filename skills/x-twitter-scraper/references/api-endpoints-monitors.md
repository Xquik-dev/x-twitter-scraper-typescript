# Xquik REST API endpoints for monitors

Active monitors cost 30 credits per active monitor-hour.
Account and keyword monitors check every second, and tweet monitors check every 2 to 4 seconds.
Events and webhook deliveries are included with no monitor count limit.

### Create monitor

```
POST /monitors
```

The request body has this shape.

```json
{
  "username": "elonmusk",
  "eventTypes": ["tweet.new", "tweet.reply", "tweet.quote"]
}
```

The response has this shape.

```json
{
  "id": "7",
  "username": "elonmusk",
  "xUserId": "44196397",
  "eventTypes": ["tweet.new", "tweet.reply", "tweet.quote"],
  "createdAt": "2026-02-24T10:30:00.000Z"
}
```

Event types are `tweet.new`, `tweet.quote`, `tweet.reply`, `tweet.retweet` and `webhook.test`.

Returns `409 monitor_already_exists` if the username is already monitored.

### List monitors

```
GET /monitors
```

Returns configured account monitors with their current operating states.

### Get monitor

```
GET /monitors/{id}
```

### Update monitor

```
PATCH /monitors/{id}
```

The body is `{ "eventTypes": [...], "isActive": true|false }`. Both fields are optional.

### Delete monitor

```
delete request to `/monitors/{id}`
```

Stops tracking and deletes all associated data.

### Keyword monitors

```
GET /monitors/keywords
POST /monitors/keywords
GET /monitors/keywords/{id}
PATCH /monitors/keywords/{id}
delete request to `/monitors/keywords/{id}`
```

Create and manage ongoing keyword monitors at 30 credits per active monitor-hour.
Treat keyword monitors as persistent resources.
Confirm the query, delivery plan, and ongoing usage before creating or enabling one.

---
