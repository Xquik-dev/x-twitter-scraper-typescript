# Xquik REST API endpoints for trends

### List trends

```
GET /x/trends?woeid=1&count=30
GET /trends?woeid=1&count=30
```

Costs 1 credit per request. `/trends` is an alias of `/x/trends`.
Filter by `woeid`, `country`, or location name, or omit for worldwide trends.
Pass `at` to read archived trends since 2026-10-13 02:20 UTC.
Xquik saves 1 snapshot per place every 5 minutes.

Common WOEIDs include 1 (Worldwide), 23424977 (US), 23424975 (UK), and 23424969 (Turkey).
Other WOEIDs include 23424950 (Spain), 23424829 (Germany), 23424819 (France), and 23424856 (Japan).
Additional regions are 23424848 (India), 23424768 (Brazil), 23424775 (Canada), and 23424900 (Mexico).

The response has this shape.

```json
{
  "trends": [{ "name": "#AI", "description": "...", "rank": 1, "query": "#AI" }],
  "total": 30,
  "woeid": 1
}
```

---
