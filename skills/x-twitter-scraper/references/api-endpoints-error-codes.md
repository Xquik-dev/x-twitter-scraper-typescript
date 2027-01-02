# Xquik REST API error codes

| Status | Code                         | Meaning                                                                               |
| ------ | ---------------------------- | ------------------------------------------------------------------------------------- |
| 400    | `invalid_input`              | Request body failed validation                                                        |
| 400    | `invalid_id`                 | Path parameter is not a valid ID                                                      |
| 400    | `invalid_json`               | Invalid JSON in request body                                                          |
| 400    | `invalid_tweet_url`          | Tweet URL format is invalid                                                           |
| 400    | `invalid_tweet_id`           | Tweet ID is empty or invalid                                                          |
| 400    | `invalid_username`           | X username is empty or invalid                                                        |
| 400    | `invalid_tool_type`          | Extraction tool type not recognized                                                   |
| 400    | `invalid_format`             | Export format not `csv`, `html`, `json`, `md`, `md-document`, `pdf`, `txt`, or `xlsx` |
| 400    | `invalid_params`             | Export query parameters are missing or invalid                                        |
| 400    | `missing_query`              | Required query parameter is missing                                                   |
| 400    | `missing_params`             | Required query parameters are missing                                                 |
| 400    | `no_media`                   | Tweet has no downloadable media                                                       |
| 400    | `webhook_inactive`           | Webhook is disabled (test-webhook only)                                               |
| 401    | `unauthenticated`            | Missing or invalid API key                                                            |
| 403    | `account_needs_reauth`       | X account session expired. Reconnect at `dashboard.xquik.com/en/x-accounts`           |
| 403    | `api_key_budget_reached`     | API key reached its monthly spend limit                                               |
| 402    | `no_subscription`            | No active plan. Manage billing at `dashboard.xquik.com/en/billing`                    |
| 402    | `subscription_inactive`      | Plan is not active                                                                    |
| 402    | `no_credits`                 | No credit balance record exists                                                       |
| 402    | `insufficient_credits`       | Credit balance is too low                                                             |
| 403    | `api_key_limit_reached`      | API key limit reached (100 max)                                                       |
| 404    | `not_found`                  | Resource does not exist                                                               |
| 404    | `user_not_found`             | X user not found                                                                      |
| 404    | `tweet_not_found`            | Tweet not found                                                                       |
| 404    | `style_not_found`            | No cached style found                                                                 |
| 404    | `draft_not_found`            | Draft not found                                                                       |
| 409    | `monitor_already_exists`     | Duplicate monitor for same username                                                   |
| 422    | `login_failed`               | Account connection failed. Reconnect at `dashboard.xquik.com/en/x-accounts`           |
| 424    | `account_required`           | No connected X account. Connect one at `dashboard.xquik.com/en/x-accounts`            |
| 429    | -                            | Rate limited. Honor `Retry-After` and retry with backoff                              |
| 429    | `x_api_rate_limited`         | X data source rate limited. Retry                                                     |
| 500    | `internal_error`             | Server error                                                                          |
| 502    | `stream_registration_failed` | Stream registration failed. Retry                                                     |
| 502    | `x_api_unavailable`          | X data source temporarily unavailable                                                 |
| 502    | `x_api_unauthorized`         | X data source authentication failed. Retry                                            |

## Standard rate limits

Xquik enforces 3 standard X (Twitter) API rate limit windows per user.
Reads allow 500 requests per second.
Xquik changes allow 6,000 requests per 60 seconds.
Connected X write actions allow 120 requests per 60 seconds.
Authenticated responses return `RateLimit-Policy` and `RateLimit` headers.
HTTP 429 responses include `Retry-After`.
Read the [rate limit guide](https://docs.xquik.com/guides/rate-limits) for recovery details.
