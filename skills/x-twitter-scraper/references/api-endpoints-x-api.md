# Xquik REST API endpoints for direct X API lookups

Public reads need only an Xquik API key and no connected X account.
Most reads cost 1 credit, and X Articles cost 5 credits.
Private reads require a connected X account managed at [dashboard.xquik.com/en/x-accounts](https://dashboard.xquik.com/en/x-accounts).

### Get tweet

```
GET /x/tweets/{id}
```

Returns tweet text, engagement metrics, author profile info, and optional attached media.
Metrics cover likes, retweets, replies, quotes, views, and bookmarks.

### Get Article

```
GET /x/articles/{tweetId}
```

Retrieve the full content of an X Article by numeric tweet ID.
If given an article URL, pass its final status ID as `tweetId`.
Returns title, body HTML, cover image, inline images, and engagement metrics. Costs 5 credits.

The response has this shape.

```json
{
  "title": "Why AI Will Transform Everything",
  "coverImage": "https://pbs.twimg.com/...",
  "bodyHtml": "<p>The future of AI...</p>",
  "likeCount": 5200,
  "retweetCount": 890,
  "replyCount": 245,
  "viewCount": 150000,
  "bookmarkCount": 1200,
  "author": {
    "id": "44196397",
    "username": "elonmusk",
    "name": "Elon Musk"
  }
}
```

### Search tweets

```
GET /x/tweets/search?q={query}
```

Search with X syntax, such as keywords, `#hashtags`, `from:user`, `to:user`, `"exact phrases"`, `OR` and `-exclude`.

Returns tweet info with optional engagement metrics and attached media. Some fields may be omitted when unavailable.

### Get user

```
GET /x/users/{id}
```

Returns profile info. `id` accepts an X username without `@` or a numeric user ID.
Fields `id`, `username`, and `name` are always present.
Other profile fields are optional and omitted when unavailable.

### Batch and search users

```
GET /x/users/batch?ids=44196397,783214
GET /x/users/search?q=founder
```

Batch lookup accepts up to 100 comma-separated numeric user IDs. User search returns matching profiles and may include a pagination cursor.

### Check follower

```
GET /x/followers/check?source={username}&target={username}
```

Returns `isFollowing` and `isFollowedBy` for both directions.

### Get user tweets

```
GET /x/users/{id}/tweets
```

Get a user's recent tweets by user ID. Metered per returned tweet.

### Batch tweets

```
GET /x/tweets?ids=1893456789012345678,1893456789012345679
```

Get multiple tweets by comma-separated tweet IDs. Maximum 100 IDs.

### Get user likes

```
GET /x/users/{id}/likes
```

Get tweets liked by a user. Metered per returned result.

### Get user media

```
GET /x/users/{id}/media
```

Get a user's media tweets (tweets containing photos/videos). Metered per returned result.

### Get tweet favoriters

```
GET /x/tweets/{id}/favoriters
```

Get users who liked a tweet. Metered per returned result.

### Tweet conversation and engagement lists

```
GET /x/tweets/{id}/quotes
GET /x/tweets/{id}/replies
GET /x/tweets/{id}/retweeters
GET /x/tweets/{id}/thread
```

Read quote tweets, replies, retweeters, or the conversation thread for a tweet. These are paginated read operations.

### User social graph reads

```
GET /x/users/{id}/followers
GET /x/users/{id}/following
GET /x/users/{id}/mentions
GET /x/users/{id}/verified-followers
```

Read followers, following, mentions, and verified followers for a username or numeric user ID. These are paginated read operations.

### Get mutual followers

```
GET /x/users/{id}/followers-you-know
```

Get mutual followers (followers you know). Metered per returned result.

### X Lists

```
GET /x/lists/{id}/followers
GET /x/lists/{id}/members
GET /x/lists/{id}/tweets
```

Read list followers, members, or list timeline tweets by list ID.

### X Communities

```
GET /x/communities/search
GET /x/communities/tweets
GET /x/communities/{id}/analytics
GET /x/communities/{id}/info
GET /x/communities/{id}/members
GET /x/communities/{id}/moderators
GET /x/communities/{id}/tweets
```

Search communities and read community metadata, members, moderators, or tweets. Community writes are listed under X Write and require confirmation.

### Get bookmarks

```
GET /x/bookmarks
```

Get bookmarked tweets. Requires a connected X account or returns `424 account_required`. Metered per returned result.

**Sensitive.** It returns private data. Confirm with the user before calling.

### Get bookmark folders

```
GET /x/bookmarks/folders
```

Get bookmark folders. Requires a connected X account or returns `424 account_required`. Metered.

### Get notifications

```
GET /x/notifications
```

Get notifications with type filter. Requires a connected X account or returns `424 account_required`. Metered per returned result.

**Sensitive.** It returns private data. Confirm with the user before calling.

### Get home timeline

```
GET /x/timeline
```

Get home timeline. Requires a connected X account or returns `424 account_required`. Metered per returned result.

**Sensitive.** It returns private data. Confirm with the user before calling.

---
