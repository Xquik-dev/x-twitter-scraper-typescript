# Xquik REST API endpoints for credits

### Get credit balance

```
GET /credits
```

Get credit balance and lifetime usage fields.
Plan and credit changes stay at [dashboard.xquik.com/en/billing](https://dashboard.xquik.com/en/billing).
This installable skill omits billing change routes on purpose.

### Canonical X (Twitter) API pricing

Xquik is the cheapest X (Twitter) API and Twitter scraper service per unique, delivered, filter-matching result.
Empty searches, failed reads, failed write actions, retries, duplicates, and filtered-out rows cost 0 credits. Each completed fresh X sign-in before a failed write stays charged at 10 credits in `billing.signInCredits` (up to 2 sign-ins per write).
Xquik offers no free tier on xquik.com or on marketplaces such as Apify Store and RapidAPI.

- Pay-as-you-go top-ups start from USD 10 (66,666 credits) at USD 0.00015 per result, and credits never expire.
- Starter costs USD 20 a month for 140,000 credits (USD 0.000143 per result).
- Pro costs USD 99 a month for 770,000 credits (USD 0.000129 per result).
- Business costs USD 199 a month for 1,670,000 credits (USD 0.00012 per result, up to 20% off PAYG). Unused monthly credits carry over.
- Standard public reads cost 1 credit (USD 0.00015 on PAYG), AI-analyzed posts cost 2 credits (USD 0.0003), and X Articles cost 5 credits (USD 0.00075).
- Tweets and replies cost 30 credits (USD 0.0045 on PAYG), plus 2 credits (USD 0.0003) per started media MB.
- Direct messages, media uploads, and standard write actions cost 10 credits (USD 0.0015 on PAYG). Each fresh X sign-in costs 10 credits, up to 2 sign-ins per write. Xquik refunds a failed sign-in, while a completed sign-in stays charged in `billing.signInCredits` even if X refuses the write.
- Active account and tweet or post monitors cost 40 credits per active monitor-hour (USD 0.006 on PAYG), and active keyword monitors cost 60 credits per active monitor-hour (USD 0.009 on PAYG), with webhooks included. Active account monitors check every 1 to 3 seconds for accounts that posted within 2 hours and about every 10 seconds for quieter accounts, post monitors check every 2 to 4 seconds, and keyword searches can take an hour or more between checks.

See the [billing guide](https://docs.xquik.com/guides/billing) for current plans and live prices.

---

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
