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

Account monitors support 30 `EventType` values: `tweet.new`, `tweet.reply`, `tweet.retweet`, `tweet.quote`, `tweet.media`, `tweet.link`, `tweet.poll`, `tweet.mention`, `tweet.hashtag`, `tweet.longform`, `tweet.deleted`, `broadcast.started`, `space.started`, `profile.avatar.changed`, `profile.banner.changed`, `profile.name.changed`, `profile.username.changed`, `profile.bio.changed`, `profile.location.changed`, `profile.url.changed`, `profile.verified.changed`, `profile.protected.changed`, `profile.pinned_tweet.changed`, `profile.unavailable.changed`, `profile.followers.changed`, `profile.following.changed`, `following.added`, `following.removed`, `follower.added`, and `follower.removed`. `webhook.test` is sent only by `POST /webhooks/{id}/test` and is not a monitor event type.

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
