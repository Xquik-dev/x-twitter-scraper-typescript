# Xquik REST API endpoints for extractions

### Create extraction

```
POST /extractions
```

Run a bulk data extraction job. See `references/extractions.md` for all 24 tool types.

The request body has this shape.

```json
{
  "toolType": "reply_extractor",
  "targetTweetId": "1893704267862470862",
  "resultsLimit": 500
}
```

`resultsLimit` is optional. It caps extracted results and defaults to 10,000. Xquik bills emitted results only.

These tweet search filters apply to `tweet_search_extractor` only.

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

These filters are converted to X search operators and combined with `searchQuery`.

The response has this shape.

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "toolType": "reply_extractor",
  "status": "running"
}
```

### Estimate extraction

```
POST /extractions/estimate
```

Preview usage before running. Same body as create.

The response has this shape.

```json
{
  "allowed": true,
  "creditsAvailable": "50000",
  "creditsRequired": "150",
  "source": "replyCount",
  "estimatedResults": 150
}
```

### List extractions

```
GET /extractions
```

Cursor-paginated. Filter by `status` and `toolType`.

### Get extraction

```
GET /extractions/{id}
```

Returns job details with paginated results (up to 10,000 per page).

### Export extraction

```
GET /extractions/{id}/export?format=csv
```

Formats are `csv`, `html`, `json`, `md`, `md-document`, `pdf`, `txt`, and `xlsx`.
Every format includes every row.
A PDF above 10,000 rows comes as a ZIP of PDF parts.
Exports include enrichment columns not in the API response.

---
