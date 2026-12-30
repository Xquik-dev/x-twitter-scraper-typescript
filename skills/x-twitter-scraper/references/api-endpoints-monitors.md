# Xquik REST API endpoints for monitors

Active account and tweet or post monitors cost 40 credits per active monitor-hour, and active keyword monitors cost 60 credits per active monitor-hour.
Active account monitors check every 1 to 3 seconds for accounts that posted within 2 hours and about every 10 seconds for quieter accounts, post monitors check every 2 to 4 seconds, and keyword searches can take an hour or more between checks.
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

Create and manage ongoing keyword monitors at 60 credits per active monitor-hour.
Treat keyword monitors as persistent resources.
Confirm the query, delivery plan, and ongoing usage before creating or enabling one.

---
