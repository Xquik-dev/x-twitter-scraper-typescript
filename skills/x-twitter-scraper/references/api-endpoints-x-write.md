# Xquik REST API endpoints for X writes

Write actions run through connected X accounts managed at [dashboard.xquik.com/en/x-accounts](https://dashboard.xquik.com/en/x-accounts).
Every write request requires an `account` username or account ID and a unique `Idempotency-Key`.
Tweets and replies cost 30 credits (USD 0.0045 on PAYG) once confirmed on X, plus 2 credits (USD 0.0003) per started media MB.
Direct messages, media uploads, and standard write actions cost 10 credits (USD 0.0015 on PAYG).
Each fresh X sign-in costs 10 credits, up to 2 sign-ins per write. Xquik refunds a failed sign-in, while a completed sign-in stays charged in `billing.signInCredits` even if X refuses the write.

### Create tweet

```
POST /x/tweets
```

The request body takes these fields.

| Field               | Type     | Required | Description                                                                                                                                                                |
| ------------------- | -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `account`           | string   | Yes      | Connected X username or account ID                                                                                                                                         |
| `text`              | string   | No       | Tweet text (280 chars, or 25,000 if `is_note_tweet` is true). Required unless `media` or `media_ids` is provided                                                           |
| `reply_to_tweet_id` | string   | No       | Tweet ID to reply to                                                                                                                                                       |
| `attachment_url`    | string   | No       | URL to attach as a card                                                                                                                                                    |
| `community_id`      | string   | No       | Community ID to post into                                                                                                                                                  |
| `is_note_tweet`     | boolean  | No       | Long-form note tweet (up to 25,000 chars)                                                                                                                                  |
| `media`             | string[] | No       | Publicly reachable URLs of up to 20 images, GIFs, or MP4 videos (videos up to 100 MB, 2 credits per started MB across all files). Send `media` or `media_ids`, not both    |
| `media_ids`         | string[] | No       | Up to 20 image, GIF, or video media IDs returned by `POST /x/media` for this account (valid for 24 hours, 2 credits per started MB across all files). Omit if `media` sent |

The response is `{ tweetId, success: true }`.

It can return `502 x_write_failed`.

### Delete tweet

```
delete request to `/x/tweets/{id}`
```

The body is `{ "account": "username" }`.

The response is `{ success: true }`.

### Like tweet

```
POST /x/tweets/{id}/like
```

The body is `{ "account": "username" }`.

### Unlike tweet

```
delete request to `/x/tweets/{id}/like`
```

The body is `{ "account": "username" }`.

### Retweet

```
POST /x/tweets/{id}/retweet
```

The body is `{ "account": "username" }`.

### Unretweet

```
delete request to `/x/tweets/{id}/retweet`
```

The body is `{ "account": "username" }`.

### Follow user

```
POST /x/users/{id}/follow
```

The body is `{ "account": "username" }`.

It can return `502 x_write_failed`.

### Unfollow user

```
delete request to `/x/users/{id}/follow`
```

The body is `{ "account": "username" }`.

### Remove follower

```
POST /x/users/{id}/remove-follower
```

Remove a user from your followers without blocking them.

The body is `{ "account": "username" }`.

Usage is metered per call.

### Send DM

```
POST /x/dm/{userId}
```

The request body takes these fields.

| Field                 | Type     | Required | Description                        |
| --------------------- | -------- | -------- | ---------------------------------- |
| `account`             | string   | Yes      | Connected X username or account ID |
| `text`                | string   | Yes      | Message text                       |
| `media_ids`           | string[] | No       | Media IDs to attach                |
| `reply_to_message_id` | string   | No       | Message ID to reply to             |

### Update profile

```
PATCH /x/profile
```

The body is `{ "account": "username", "name": "...", "description": "...", "location": "...", "url": "..." }`. `account` is required, and the other fields are optional.

### Update avatar

```
PATCH /x/profile/avatar
```

Update profile avatar. Max 700 KB, GIF/JPEG/PNG. Metered.

The body is FormData with `account` (required) and `file` (required, max 700 KB).

### Update banner

```
PATCH /x/profile/banner
```

Update profile banner. Max 2 MB, GIF/JPEG/PNG. Metered.

The body is FormData with `account` (required) and `file` (required, max 2 MB).

### Upload media

```
POST /x/media
```

Send FormData with `account`, `file`, and optional `is_long_video`.
For URL uploads, send JSON with `account` and a direct media `url`.

The response returns `mediaId`, `mediaUrl`, and `success`. Pass `mediaUrl` in `media` or `mediaId` in `media_ids` when creating a tweet.

### Create Community

```
POST /x/communities
```

The body is `{ "account": "username", "name": "...", "description": "..." }`. All fields are required.

### Delete Community

```
delete request to `/x/communities/{id}`
```

The body is `{ "account": "username", "community_name": "..." }`. The name is required for confirmation.

### Join Community

```
POST /x/communities/{id}/join
```

The body is `{ "account": "username" }`.

It can return `409 already_member`.

### Leave Community

```
delete request to `/x/communities/{id}/join`
```

The body is `{ "account": "username" }`.

### Get write action status

```
GET /x/write-actions/{id}
```

Check a pending write action by the ID returned from an earlier write response.

---

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
