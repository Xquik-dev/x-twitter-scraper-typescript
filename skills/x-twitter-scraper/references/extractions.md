# Xquik extraction tools

24 bulk data extraction tools. Each requires a specific target parameter.

The endpoint is `POST /extractions`.

Always estimate first.
Send `POST /extractions/estimate` with the same body to check `creditsRequired`, `creditsAvailable`, and `allowed`.

## Contents

- [Tool types](#tool-types)
- [Response](#response)
- [Retrieve results](#retrieve-results)
- [Export results](#export-results)
- [Estimate usage](#estimate-usage)

## Tool types

### Tweet-based (require `targetTweetId`)

| Tool Type           | Description                               |
| ------------------- | ----------------------------------------- |
| `reply_extractor`   | Extract users who replied to a tweet      |
| `repost_extractor`  | Extract users who retweeted a tweet       |
| `quote_extractor`   | Extract users who quote-tweeted a tweet   |
| `thread_extractor`  | Extract all tweets in a thread            |
| `article_extractor` | Extract article content linked in a tweet |
| `favoriters`        | Extract users who favorited a tweet       |

Here is an example.

```json
{
  "toolType": "reply_extractor",
  "targetTweetId": "1893704267862470862"
}
```

### User-based (require `targetUsername`)

| Tool Type                    | Description                              |
| ---------------------------- | ---------------------------------------- |
| `follower_explorer`          | Extract followers of an account          |
| `following_explorer`         | Extract accounts followed by a user      |
| `verified_follower_explorer` | Extract verified followers of an account |
| `mention_extractor`          | Extract tweets mentioning an account     |
| `post_extractor`             | Extract posts from an account            |
| `user_affiliates`            | Extract affiliated accounts of a user    |

Here is an example.

```json
{
  "toolType": "follower_explorer",
  "targetUsername": "elonmusk"
}
```

The `@` prefix is automatically stripped if included.

### User-based by ID (require `targetUserId`)

| Tool Type    | Description                      |
| ------------ | -------------------------------- |
| `user_likes` | Extract tweets liked by a user   |
| `user_media` | Extract media tweets from a user |

Here is an example.

```json
{
  "toolType": "user_likes",
  "targetUserId": "44196397"
}
```

### Community-based (require `targetCommunityId`)

| Tool Type                      | Description                                                   |
| ------------------------------ | ------------------------------------------------------------- |
| `community_extractor`          | Extract members of a community                                |
| `community_moderator_explorer` | Extract moderators of a community                             |
| `community_post_extractor`     | Extract posts from a community                                |
| `community_search`             | Search posts within a community (also requires `searchQuery`) |

Here is an example.

```json
{
  "toolType": "community_extractor",
  "targetCommunityId": "1234567890"
}
```

### List-based (require `targetListId`)

| Tool Type                | Description                 |
| ------------------------ | --------------------------- |
| `list_member_extractor`  | Extract members of a list   |
| `list_post_extractor`    | Extract posts from a list   |
| `list_follower_explorer` | Extract followers of a list |

Here is an example.

```json
{
  "toolType": "list_member_extractor",
  "targetListId": "1234567890"
}
```

### Space-based (require `targetSpaceId`)

| Tool Type        | Description                     |
| ---------------- | ------------------------------- |
| `space_explorer` | Extract participants of a Space |

Here is an example.

```json
{
  "toolType": "space_explorer",
  "targetSpaceId": "1YqKDqDXAbwKV"
}
```

### Search-based (require `searchQuery`)

| Tool Type                | Description                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| `people_search`          | Search for users by keyword                                              |
| `tweet_search_extractor` | Search and extract tweets by keyword or hashtag (default 10,000 results) |

Here is an example for people search.

```json
{
  "toolType": "people_search",
  "searchQuery": "machine learning engineer"
}
```

Here is an example for tweet search.

```json
{
  "toolType": "tweet_search_extractor",
  "searchQuery": "#AI",
  "resultsLimit": 100
}
```

### Tweet search filters

The `tweet_search_extractor` tool type supports structured search and post filter fields (see OpenAPI `ExtractionRequest` for the full list). Xquik converts search filters to X search operators and combines them with `searchQuery`.

| Field           | Type    | Description                                             |
| --------------- | ------- | ------------------------------------------------------- |
| `fromUser`      | string  | Author username                                         |
| `toUser`        | string  | Directed to user                                        |
| `mentioning`    | string  | Mentions user                                           |
| `language`      | string  | Language code (e.g., `en`)                              |
| `sinceDate`     | string  | Start date (YYYY-MM-DD)                                 |
| `untilDate`     | string  | End date (YYYY-MM-DD)                                   |
| `mediaType`     | string  | `images`, `videos`, `gifs`, `media`, `links`, or `none` |
| `minFaves`      | number  | Minimum likes                                           |
| `minRetweets`   | number  | Minimum retweets                                        |
| `minReplies`    | number  | Minimum replies                                         |
| `verifiedOnly`  | boolean | Verified authors only                                   |
| `replies`       | string  | `include`, `exclude`, or `only`                         |
| `retweets`      | string  | `include`, `exclude`, or `only`                         |
| `exactPhrase`   | string  | Exact match text                                        |
| `excludeWords`  | string  | Comma-separated words to exclude                        |
| `advancedQuery` | string  | Raw X search operators appended to query                |

Here is an example with filters.

```json
{
  "toolType": "tweet_search_extractor",
  "searchQuery": "AI",
  "fromUser": "elonmusk",
  "minFaves": 100,
  "sinceDate": "2026-01-01",
  "mediaType": "videos",
  "resultsLimit": 500
}
```

`resultsLimit` is optional. It caps extracted results and defaults to 10,000.
Xquik bills emitted results, not this upper bound.
Pass `resultsLimit` on both `POST /extractions/estimate` and `POST /extractions` to bound work.

## Response

```json
{
  "id": "77777",
  "toolType": "reply_extractor",
  "status": "completed",
  "totalResults": 150
}
```

Statuses are `pending`, `running`, `canceled`, `completed`, and `failed`.

## Retrieve results

```
GET /extractions/{id}
```

Returns paginated results, up to 10,000 per page. Each result includes these fields.

- `xUserId`, `xUsername`, `xDisplayName`
- `xFollowersCount`, `xVerified`, `xProfileImageUrl`
- `tweetId`, `tweetText`, `tweetCreatedAt` (for tweet-based extractions)

## Export results

```
GET /extractions/{id}/export?format=csv
```

Formats are `csv`, `html`, `json`, `md`, `md-document`, `pdf`, `txt`, and `xlsx`.
Every format includes every row.
A PDF above 10,000 rows comes as a ZIP of PDF parts.

Exports include enrichment columns not present in the API response.

## Estimate usage

```
POST /extractions/estimate
```

It takes the same body as create. The response has this shape.

```json
{
  "allowed": true,
  "source": "replyCount",
  "estimatedResults": 150,
  "creditsRequired": "150",
  "creditsAvailable": "50000"
}
```

If `allowed` is `false`, the extraction requires more credits than are currently available.

For tool selection and approval rules, see [mcp-tools.md](mcp-tools.md#selection-workflow).
