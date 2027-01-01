# Xquik REST API endpoints for draws

### Create draw

```
POST /draws
```

Run a giveaway draw from a tweet. Picks random winners from replies.

The request body has this shape.

```json
{
  "tweetUrl": "https://x.com/NASA/status/2102882545427714266",
  "winnerCount": 3,
  "backupCount": 2,
  "uniqueAuthorsOnly": true,
  "mustRetweet": true,
  "mustFollowUsername": "NASA",
  "filterMinFollowers": 100,
  "filterAccountAgeDays": 30,
  "filterLanguage": "en",
  "requiredKeywords": ["giveaway"],
  "requiredHashtags": ["#contest"],
  "requiredMentions": ["@NASA"]
}
```

All filter fields are optional. Only `tweetUrl` is required.

The response has this shape.

```json
{
  "id": "42",
  "tweetId": "2102882545427714266",
  "tweetUrl": "https://x.com/NASA/status/2102882545427714266",
  "tweetText": "Welcome to the Artemis Accords, Croatia 🇭🇷\n \nToday, Croatia became the 74th nation that has committed to a peaceful and prosperous exploration of space. https://t.co/Xe1nm2pkSX https://t.co/QQGjcE6KKq",
  "tweetAuthorUsername": "NASA",
  "tweetLikeCount": 9000,
  "tweetRetweetCount": 1800,
  "tweetReplyCount": 207,
  "tweetQuoteCount": 120,
  "status": "completed",
  "totalEntries": 200,
  "validEntries": 150,
  "createdAt": "2026-09-25T10:00:00.000Z",
  "drawnAt": "2026-09-25T10:01:00.000Z"
}
```

### List draws

```
GET /draws
```

Cursor-paginated. Returns compact draw objects.

### Get draw

```
GET /draws/{id}
```

Returns full draw details including winners.

### Export draw

```
GET /draws/{id}/export?format=csv&type=winners
```

Formats are `csv`, `html`, `json`, `md`, `md-document`, `pdf`, `txt`, and `xlsx`.
Types are `winners` (default) and `entries`.
Every format includes every row.
A PDF above 10,000 rows comes as a ZIP of PDF parts.

---
