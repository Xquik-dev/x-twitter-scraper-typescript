# Twitter API TypeScript SDK, X API & Twitter scraper by Xquik

[![Framer builds a tweet ticker with Xquik](https://img.youtube.com/vi/4UOSpoOoC3Y/maxresdefault.jpg)](https://youtu.be/4UOSpoOoC3Y?t=367)

[Watch Framer build a tweet ticker with Xquik, from 6:07](https://youtu.be/4UOSpoOoC3Y?t=367).

This Twitter API TypeScript SDK and X API client calls the Xquik REST API.
It is a typed client for the Xquik X (Twitter) data API in Node.js, Bun, Deno, and JavaScript.
Use this Twitter scraper TypeScript SDK for Twitter search and to scrape tweets and posts.
Read profiles, followers, Twitter trends, monitor alerts, and X (Twitter) webhooks with the same client.
Strict TypeScript types cover every request and response.

Xquik is the cheapest X (Twitter) API and Twitter scraper service regardless of rival list prices, billed per unique, delivered, filter-matching result.
Pay-as-you-go (PAYG) top-ups cost USD 0.00015 per result, and Business plans drop that rate to USD 0.00012.
Empty searches, failed calls, and filtered-out rows cost 0 credits.
Xquik offers no free tier on xquik.com or marketplaces.
Public reads and search run on Xquik's own infrastructure with no X (Twitter) developer account, no cookies, and no connected X account.
Connected X accounts handle only posting and write actions.

Xquik is the world's fastest and cheapest X (Twitter) scraper service with the most complete X (Twitter) data.
Most other Apify Actors charge before filtering or deduplication.
Xquik charges only for delivered, unique, filter-matching results and never pads rows.
Xquik is independent and not affiliated with X Corp.

<!-- trust:win:start -->

The Xquik REST API read 45 tweets per second on 2026-10-15. That cost $0.00015 per tweet. The fastest of 4 rival Actors read 12.5 per second. The cheapest cost $0.000173 per tweet. [Compare each run](https://xquik.com/en/benchmarks#benchmark-x-tweet-scraper). Most rival Actors charge before they filter or drop repeats. Xquik charges only for delivered, unique, filter-matching results.

<!-- trust:win:end -->

## Install the X (Twitter) API TypeScript SDK

The SDK requires Node.js 20 or later.
Install the X (Twitter) API npm and Twitter scraper npm package for Node.js, pnpm, or Bun.

```sh
npm install x-twitter-scraper
```

## Use the X (Twitter) API from JavaScript

Sign up at [dashboard.xquik.com/en/signup](https://dashboard.xquik.com/en/signup).
Create an API key at [dashboard.xquik.com](https://dashboard.xquik.com/en/api-keys).
Set `X_TWITTER_SCRAPER_API_KEY` to that Xquik X (Twitter) API key, then run this tweet search.
Use the same X (Twitter) API JavaScript and X (Twitter) API Node client in ESM or CommonJS.

<!-- prettier-ignore -->
```js
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper({
  apiKey: process.env['X_TWITTER_SCRAPER_API_KEY'], // Optional. The client reads this variable.
});

const response = await client.x.tweets.search({ q: 'from:elonmusk', limit: 10 });
for (const tweet of response.tweets) console.log(tweet.id, tweet.text);
```

Next, read the [TypeScript SDK guide](https://docs.xquik.com/sdks/typescript), [API map](api.md) or [REST reference](https://docs.xquik.com/api-reference/overview).

<!-- trust:start -->

## Benchmarks & usage

[![x-twitter-scraper downloads on npm](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fnpm-x-twitter-scraper.json)](https://www.npmjs.com/package/x-twitter-scraper)
[![X (Twitter) API p99 server read time](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Frest-p99.json)](https://xquik.com/en/benchmarks#speed)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/13740/badge)](https://www.bestpractices.dev/projects/13740)

- 11,000+ downloads of x-twitter-scraper on npm ([source](https://www.npmjs.com/package/x-twitter-scraper)) <!-- trust:npm-x-twitter-scraper 11658 -->
- 24.2 s p99 REST server read time over 7 days, failures included ([source](https://xquik.com/en/benchmarks#speed)) <!-- trust:rest-p99 24197 -->
- This repo meets the OpenSSF Best Practices passing criteria ([source](https://www.bestpractices.dev/projects/13740)) <!-- trust:openssf-x-twitter-scraper-typescript 1 -->

Checked on 2026-12-28. See each number with its date & source on [xquik.com/en/benchmarks](https://xquik.com/en/benchmarks) or as [JSON](https://xquik.com/trust.json).

<!-- trust:end -->

## Fastest JavaScript X (Twitter) scraper library

Use this Twitter scraper JavaScript library and tweet scraper on Xquik infrastructure.
Each page is 1 SDK call, with no browser and no X login.
`client.x.tweets.search()` accepts `limit`, while paginated user timeline and follower reads accept `pageSize`.
Read the p99 server read time under [Benchmarks & usage](#benchmarks--usage).

```ts
const page = await client.x.tweets.search({ q: 'from:NASA', limit: 25 });
for (const tweet of page.tweets) console.log(tweet.id, tweet.text);

const timeline = await client.x.users.retrieveTweets('NASA', { pageSize: 20 });
for (const tweet of timeline.tweets) console.log(tweet.id, tweet.text);
```

## Migrate from TwitterAPI.io to Xquik

TwitterAPI.io permanently discontinued its API on 2026-12-19 and now returns HTTP `410` (`service_discontinued`).
Migrate TwitterAPI.io or `twitter-api-v2` Node.js and TypeScript workloads to this typed X (Twitter) API TypeScript SDK in a few lines.
Xquik is the cheapest active TwitterAPI.io alternative regardless of rival list prices, at USD 0.00015 per unique, delivered, filter-matching result.
Empty searches, failed calls, and filtered-out rows cost 0 credits.

`client.x.tweets.search()` accepts `limit`, while timeline, follower, following, and reply reads such as `client.x.users.retrieveTweets()`, `client.x.users.retrieveFollowers()`, `client.x.users.retrieveFollowing()`, and `client.x.tweets.getReplies()` accept `pageSize`.

| Discontinued TwitterAPI.io route     | Xquik TypeScript SDK call                                            | REST route                    |
| ------------------------------------ | -------------------------------------------------------------------- | ----------------------------- |
| `GET /twitter/tweet/advanced_search` | `client.x.tweets.search({ q, limit: 20 })`                           | `GET /x/tweets/search`        |
| `GET /twitter/tweets`                | `client.x.tweets.retrieve(tweetId)`                                  | `GET /x/tweets/{id}`          |
| `GET /twitter/tweet/replies`         | `client.x.tweets.getReplies(tweetId, { pageSize: 20 })`              | `GET /x/tweets/{id}/replies`  |
| `GET /twitter/user/info`             | `client.x.users.retrieve(username)`                                  | `GET /x/users/{id}`           |
| `GET /twitter/user/last_tweets`      | `client.x.users.retrieveTweets(username, { pageSize: 20 })`          | `GET /x/users/{id}/tweets`    |
| `GET /twitter/user/followers`        | `client.x.users.retrieveFollowers(username, { pageSize: 50 })`       | `GET /x/users/{id}/followers` |
| `GET /twitter/user/followings`       | `client.x.users.retrieveFollowing(username, { pageSize: 50 })`       | `GET /x/users/{id}/following` |
| `GET /twitter/trends`                | `client.x.getTrends()`                                               | `GET /x/trends`               |
| `POST /twitter/create_tweet_v2`      | `client.x.tweets.create({ account, text, 'Idempotency-Key': uuid })` | `POST /x/tweets`              |

```ts
import crypto from 'node:crypto';
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper();

// Search tweets using q and limit.
const searchPage = await client.x.tweets.search({ q: 'from:NASA', queryType: 'Latest', limit: 20 });

// Read timelines and followers using pageSize.
const userTweets = await client.x.users.retrieveTweets('NASA', { pageSize: 20 });
const followers = await client.x.users.retrieveFollowers('NASA', { pageSize: 50 });

// Write actions require a connected X account and a unique Idempotency-Key.
await client.x.tweets.create({
  account: '@your_connected_account',
  text: 'Hello from Xquik.',
  'Idempotency-Key': crypto.randomUUID(),
});
```

Read the full [TwitterAPI.io migration guide](https://docs.xquik.com/alternatives/twitterapi-io) or the [official X API migration guide](https://docs.xquik.com/alternatives/x-api).

## Pi coding agent package

Install the bundled Xquik Skills from npm.

```sh
pi install npm:x-twitter-scraper
```

Pi loads 3 packaged Skills.

- `x-twitter-scraper` for API and MCP integration.
- `xquik-social-research` for public X research.
- `xquik-account-automation` for approved connected-account write actions.

Import the typed SDK from the same npm package.

## Common Twitter & X tasks with the X (Twitter) API

| Task                                 | REST route                                    | Usage                                                        |
| ------------------------------------ | --------------------------------------------- | ------------------------------------------------------------ |
| Search tweets without the X API      | `GET /x/tweets/search`                        | Use keyword or advanced operator queries with `limit`.       |
| Read a single tweet or X Article     | `GET /x/tweets/{id}`, `/x/articles/{tweetId}` | Works with API key, guest wallet, or direct MPP 402.         |
| Read an X profile timeline           | `GET /x/users/{id}/tweets`                    | Pass `pageSize` and `cursor` to read each page.              |
| Scrape Twitter followers             | `GET /x/users/{id}/followers`                 | Pass `pageSize` or run an extraction for full exports.       |
| Scrape following accounts            | `GET /x/users/{id}/following`                 | Pass `pageSize` or run an extraction for full exports.       |
| Read past trends of a place          | `GET /x/trends/history`                       | Pick a range & a step between lists.                         |
| Read a Community Notes contributor   | `GET /x/community-notes/contributors/{alias}` | List their notes & deleted notes.                            |
| Read Community analytics             | `GET /x/communities/{id}/analytics`           | Read activity counts & daily changes.                        |
| Export large X datasets              | `POST /extractions`                           | Poll status, then download CSV, JSON, or XLSX files.         |
| Download or upload X (Twitter) media | `/x/media/*`                                  | Pass `'Idempotency-Key'` on uploads for a connected account. |
| Monitor X (Twitter) accounts         | `POST /monitors`                              | Deliver events through HMAC webhooks or SSE streams.         |
| Replay X (Twitter) webhook events    | `POST /webhooks/{id}/replay`                  | Call `client.webhooks.replay()` for a 30-day event window.   |
| Run Twitter giveaway draws           | `POST /draws`                                 | Confirm the tweet & entry rules.                             |
| Post or reply                        | `POST /x/tweets`                              | Requires a connected X account and `'Idempotency-Key'`.      |
| Send a direct message                | `POST /x/dm/{userId}`                         | Requires a connected X account and `'Idempotency-Key'`.      |

## AI agent workflows with remote MCP

Use the typed REST SDK in application code, and connect AI agents to the remote X (Twitter) MCP server at `https://xquik.com/mcp` over Streamable HTTP.
Code Mode loads 4 tools (`docs`, `search`, `execute`, and `whoami`) to keep agent context small.

For Claude Code, add this configuration to `.mcp.json` and sign in with OAuth 2.1 through `/mcp` or `claude mcp login xquik`.

```json
{
  "mcpServers": {
    "xquik": {
      "type": "http",
      "url": "https://xquik.com/mcp"
    }
  }
}
```

Codex CLI 0.147.0 or later connects to `https://xquik.com/mcp` with OAuth 2.1.

```sh
codex mcp add xquik --url https://xquik.com/mcp
codex mcp login xquik
```

For headless setups or Codex CLI builds older than 0.147.0, export `XQUIK_API_KEY` and pass `--bearer-token-env-var XQUIK_API_KEY` to `codex mcp add`.

Follow the [MCP guide](https://docs.xquik.com/mcp/overview) for Cursor and Windsurf setup.
Use `https://xquik.com/mcp?app=claude` for Claude OAuth 2.1, `https://xquik.com/mcp?app=chatgpt` for ChatGPT OAuth 2.1, and `https://docs.xquik.com/mcp` for public docs search.
AI agents can also file bugs or feature requests through MCP or `client.support.tickets.create()` (`POST /api/v1/support/tickets`), documented under [Create a support ticket](#create-a-support-ticket).

## Request & response types

The package types every request parameter and response field. Import those types from the package.

<!-- prettier-ignore -->
```ts
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper({
  apiKey: process.env['X_TWITTER_SCRAPER_API_KEY'], // Optional. The client reads this variable.
});

const searchParams: XTwitterScraper.X.TweetSearchParams = { q: 'from:elonmusk', limit: 10 };
const searchPage: XTwitterScraper.X.TweetSearchResponse = await client.x.tweets.search(searchParams);

const timelineParams: XTwitterScraper.X.UserRetrieveTweetsParams = { pageSize: 20 };
const timelinePage: XTwitterScraper.FilterablePaginatedTweets = await client.x.users.retrieveTweets(
  'NASA',
  timelineParams,
);
```

Editors show each method, parameter, and field description from its docstring.

## Guest wallets & direct MPP HTTP 402 access

### Prepaid guest wallets (no account required)

Prepaid [Guest Wallets](https://docs.xquik.com/guides/guest-wallets) provide accountless access from USD 10 to USD 250 with no Xquik signup.
They cover eligible public reads including `GET /x/tweets/search`, user timelines, followers, following, replies, threads, profiles, communities, lists, and trends.
Each unique, delivered, filter-matching result costs USD 0.00015.
Create a wallet only after the user confirms the amount, and send a cryptographically random UUID v4 `Idempotency-Key`.

```sh
idempotency_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
curl -fsS -X POST https://xquik.com/api/v1/guest-wallets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $idempotency_key" \
  -d '{"amount_minor": 1000, "currency": "usd"}'
```

Or create, poll, search, and top up through the TypeScript SDK.

```ts
import crypto from 'node:crypto';
import XTwitterScraper from 'x-twitter-scraper';

const bootstrapClient = new XTwitterScraper({ apiKey: '' });
const created = await bootstrapClient.guestWallets.create({
  amount_minor: 1000,
  currency: 'usd',
  'Idempotency-Key': crypto.randomUUID(),
});

// Store created.api_key and the Idempotency-Key securely. Give only created.checkout_url to the user.
const guestClient = new XTwitterScraper({
  apiKey: null,
  bearerToken: process.env['XQUIK_GUEST_API_KEY'],
});

const wallet = await guestClient.guestWallets.retrieveStatus();
if (wallet.usable) {
  const results = await guestClient.x.tweets.search({ q: 'from:NASA', limit: 10 });
  for (const tweet of results.tweets) console.log(tweet.id, tweet.text);
}

// Top up an existing wallet with a new UUID v4 Idempotency-Key after user confirmation.
const topup = await guestClient.guestWallets.topup({
  amount_minor: 2500,
  currency: 'usd',
  'Idempotency-Key': crypto.randomUUID(),
});
console.log(topup.checkout_url);
```

Keep guest keys and creation `Idempotency-Key` values out of source code, URLs, and logs.

### Direct MPP HTTP 402 (21 fixed-price GET routes)

Direct [Machine Payments Protocol](https://docs.xquik.com/mpp/machine-payments-protocol) HTTP 402 payments settle per call with Tempo USDC (`charge` intent) and require no account or API key.
Direct MPP covers only the 21 fixed-price `x-payment-info` GET routes in [`https://xquik.com/openapi.json`](https://xquik.com/openapi.json).

- **Tweets (USD 0.00015 per call).** `GET /x/tweets/{id}`, `GET /x/tweets/{id}/translation`, `GET /x/tweets/{id}/embed`.
- **Articles (USD 0.00075 per call).** `GET /x/articles/{tweetId}`.
- **Profiles & follow checks (USD 0.00015 per call).** `GET /x/users/{id}`, `GET /x/followers/check`.
- **Trends (USD 0.00015 per call).** `GET /x/trends`, `GET /trends`.
- **Communities & lists (USD 0.00015 per call).** `GET /x/communities/{id}/info`, `GET /x/communities/{id}/analytics`, `GET /x/lists/{id}`.
- **Broadcasts & Spaces (USD 0.00015 per call).** `GET /x/broadcasts/{id}`, `GET /x/spaces/{id}`, `GET /x/spaces/{id}/replay`.
- **Sports metadata (7 routes, USD 0.00015 per call).** `GET /x/sports/{league}/games`, `GET /x/sports/{league}/games/{id}`, `/audience`, `/box-score`, `/plays`, `/roster`, and `/player-props`.

Direct MPP HTTP 402 never covers `GET /x/tweets/search`, user timelines, followers, or paginated feeds.
Use a prepaid Guest Wallet or an Xquik API key for search and multi-page reads.
Follow the [MPP quickstart](https://docs.xquik.com/mpp/quickstart) for Tempo USDC setup.

## Streaming events

`client.events.stream()` yields each monitor event as it happens.
Stream X (Twitter) webhook and monitor X (Twitter) account events live.

```ts
const stream = await client.events.stream();

for await (const event of stream) {
  console.log(event.type, event.id);
}
```

Pass `{ 'Last-Event-ID': '42' }` to resume after event 42.
Break out of the loop or call `stream.controller.abort()` to close the stream.
To replay past deliveries for an active signed HTTPS webhook from the last 30 days, call `client.webhooks.replay(id, { from, to, status })`.

## File uploads

Uploading media is a write action for a connected X account (10 credits per upload) and requires a unique `'Idempotency-Key'` per intended write.
Pass file uploads in these forms.

- A `File` or an object with the same structure
- A `fetch` `Response` or an object with the same structure
- An `fs.ReadStream`
- The return value of the `toFile` helper

```ts
import crypto from 'node:crypto';
import fs from 'node:fs';
import XTwitterScraper, { toFile } from 'x-twitter-scraper';

const client = new XTwitterScraper();

const logoResponse = await fetch('https://xquik.com/logo.png');
if (!logoResponse.ok) throw new Error(`Download failed: HTTP ${logoResponse.status}`);
const bytes = new Uint8Array(await logoResponse.arrayBuffer());
fs.writeFileSync('logo.png', bytes);

// Stream a local file with Node fs.
await client.x.media.upload({
  account: '@elonmusk',
  file: fs.createReadStream('logo.png'),
  'Idempotency-Key': crypto.randomUUID(),
});

// Pass a web File.
await client.x.media.upload({
  account: '@elonmusk',
  file: new File([bytes], 'logo.png', { type: 'image/png' }),
  'Idempotency-Key': crypto.randomUUID(),
});

// Pass a fetch Response.
const uploadResponse = await fetch('https://xquik.com/logo.png');
if (!uploadResponse.ok) throw new Error(`Download failed: HTTP ${uploadResponse.status}`);
await client.x.media.upload({
  account: '@elonmusk',
  file: uploadResponse,
  'Idempotency-Key': crypto.randomUUID(),
});

// Convert bytes with toFile.
await client.x.media.upload({
  account: '@elonmusk',
  file: await toFile(bytes, 'logo.png'),
  'Idempotency-Key': crypto.randomUUID(),
});
```

## Handling errors

The SDK throws an `APIError` subclass for connection failures and non-2xx responses.

<!-- prettier-ignore -->
```ts
const paginatedTweets = await client.x.tweets
  .search({ q: 'from:elonmusk', limit: 10 })
  .catch(async (err) => {
    if (err instanceof XTwitterScraper.APIError) {
      console.log(err.status); // 400
      console.log(err.name); // BadRequestError
      console.log(err.headers); // {server: 'nginx', ...}
    } else {
      throw err;
    }
  });
```

| Status code | Error type                 |
| ----------- | -------------------------- |
| 400         | `BadRequestError`          |
| 401         | `AuthenticationError`      |
| 403         | `PermissionDeniedError`    |
| 404         | `NotFoundError`            |
| 409         | `ConflictError`            |
| 422         | `UnprocessableEntityError` |
| 429         | `RateLimitError`           |
| >=500       | `InternalServerError`      |
| N/A         | `APIConnectionError`       |

### Retries

The SDK retries connection errors and HTTP 408, 409, 429, and 5xx responses.
It uses exponential backoff and attempts 2 retries by default.

Set `maxRetries` to change or disable retries.

<!-- prettier-ignore -->
```js
// Change the default for all requests.
const client = new XTwitterScraper({
  maxRetries: 0,
});

// Override one request.
await client.x.tweets.search({ q: 'from:elonmusk', limit: 10 }, {
  maxRetries: 5,
});
```

### Timeouts

Requests time out after 80 seconds. Set a custom `timeout` when needed.

<!-- prettier-ignore -->
```ts
// Change the default for all requests.
const client = new XTwitterScraper({
  timeout: 20 * 1000,
});

// Override one request.
await client.x.tweets.search({ q: 'from:elonmusk', limit: 10 }, {
  timeout: 5 * 1000,
});
```

On timeout, the SDK throws an `APIConnectionTimeoutError`.

Timed-out requests follow the [default retry policy](#retries).

## Raw response data

Call `.asResponse()` on any returned `APIPromise` to access the raw `fetch()` response.
It returns after receiving successful headers without consuming the body.
Then parse or stream the body.

Call `.withResponse()` to receive the raw response and parsed data together.
This method consumes and parses the body before returning.

<!-- prettier-ignore -->
```ts
const client = new XTwitterScraper();

const response = await client.x.tweets.search({ q: 'from:elonmusk', limit: 10 }).asResponse();
console.log(response.headers.get('X-My-Header'));
console.log(response.statusText); // access the underlying Response object

const { data: paginatedTweets, response: raw } = await client.x.tweets
  .search({ q: 'from:elonmusk', limit: 10 })
  .withResponse();
console.log(raw.headers.get('X-My-Header'));
console.log(paginatedTweets.has_next_page);
```

## Logging

> [!IMPORTANT]
> Log messages are for debugging only. The format and content of log messages may change
> between releases.

### Log levels

Configure the log level in 2 ways.

1. Set the `X_TWITTER_SCRAPER_LOG` environment variable.
2. Set the `logLevel` client option. It overrides the environment variable.

```ts
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper({
  logLevel: 'debug', // Show all log messages
});
```

Log levels run from most to least verbose.

- `'debug'` shows debug messages, info, warnings, and errors.
- `'info'` shows info messages, warnings, and errors.
- `'warn'` shows warnings and errors. It is the default.
- `'error'` shows only errors.
- `'off'` disables all logging.

The `'debug'` level logs HTTP request and response metadata with method, status, duration, URL path, and query parameter names.
Header values stay only for standard headers such as `content-type` and `x-request-id`. Other header values, query values, and redirect paths appear as `***`.
Log output omits request bodies, response bodies, custom fetch options, error messages, and raw stream messages at every level.

### Custom logger

The SDK logs through `globalThis.console` by default. Pass a custom logger instead.
It works with [pino](https://www.npmjs.com/package/pino), [winston](https://www.npmjs.com/package/winston), and [bunyan](https://www.npmjs.com/package/bunyan).
It also works with [consola](https://www.npmjs.com/package/consola), [signale](https://www.npmjs.com/package/signale), and [@std/log](https://jsr.io/@std/log).

The `logLevel` option still controls custom logger output.

```ts
import XTwitterScraper from 'x-twitter-scraper';
import pino from 'pino';

const logger = pino();

const client = new XTwitterScraper({
  logger: logger.child({ name: 'XTwitterScraper' }),
  logLevel: 'debug', // Send all messages to pino, allowing it to filter
});
```

## Custom requests

The SDK types every documented endpoint, parameter, and response property.
Use its lower-level methods for undocumented API features.

### Undocumented endpoints

Use `client.get`, `client.post`, or another HTTP method for undocumented endpoints.
Client options, including retries, apply to these requests.

```ts
const page = await client.get('/x/tweets/search', { query: { q: 'from:NASA', limit: 1 } });
console.log(page);
```

### Undocumented request parameters

Add `// @ts-expect-error` to an undocumented parameter.
The SDK sends extra values without runtime type validation.

```ts
await client.x.tweets.search({
  q: 'from:NASA',
  limit: 10,
  // @ts-expect-error baz is not yet public
  baz: 'undocumented option',
});
```

The SDK sends extra `GET` parameters in the query.
It sends all other extra parameters in the body.

Send explicit extra arguments through the `query`, `body`, and `headers` options.

### Undocumented response properties

Add `// @ts-expect-error` to the response object or cast it to the required type.
The SDK does not validate or remove extra API response properties.

## Custom fetch client

The SDK uses the global `fetch` function by default.

Polyfill `globalThis.fetch` to use another `fetch` implementation.

```ts
import { fetch } from 'undici';

globalThis.fetch = fetch;
```

Or pass it to the client.

```ts
import XTwitterScraper from 'x-twitter-scraper';
import { fetch } from 'undici';

const client = new XTwitterScraper({ fetch });
```

## Fetch options

Set `fetchOptions` on the client or request without replacing `fetch`.
Request options take precedence.

```ts
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper({
  fetchOptions: {
    // `RequestInit` options
  },
});
```

### Proxies

Add runtime-specific proxy settings through `fetchOptions`.

**Node** <sup>[[docs](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md#example---proxyagent-with-fetch)]</sup>

```ts
import XTwitterScraper from 'x-twitter-scraper';
import * as undici from 'undici';

const proxyAgent = new undici.ProxyAgent('http://localhost:8888');
const client = new XTwitterScraper({
  fetchOptions: {
    dispatcher: proxyAgent,
  },
});
```

If TypeScript loads the DOM lib, `fetchOptions` rejects `dispatcher`. TypeScript loads it when `lib` is unset. Call `undici.setGlobalDispatcher(proxyAgent)` there instead. It applies to every `fetch` in the process.

**Bun** <sup>[[docs](https://bun.sh/guides/http/proxy)]</sup>

```ts
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper({
  fetchOptions: {
    proxy: 'http://localhost:8888',
  },
});
```

**Deno** <sup>[[docs](https://docs.deno.com/api/deno/~/Deno.createHttpClient)]</sup>

```ts
import XTwitterScraper from 'npm:x-twitter-scraper';

const httpClient = Deno.createHttpClient({ proxy: { url: 'http://localhost:8888' } });
const client = new XTwitterScraper({
  fetchOptions: {
    client: httpClient,
  },
});
```

## Semantic versioning

This package follows [SemVer](https://semver.org/spec/v2.0.0.html) with these exceptions.

1. Static type changes that preserve runtime behavior.
2. Changes to undocumented internals that stay public.
3. Changes unlikely to affect normal use.

Open an [issue](https://github.com/Xquik-dev/x-twitter-scraper-typescript/issues) with questions, bugs or suggestions.

## Runtime support

The package requires [maintained Node.js](https://endoflife.date/nodejs) 20 or later.
It also detects Deno, edge runtimes, and browsers.
The SDK does not support React Native.

Request another runtime in a GitHub issue.

## Pricing & plans

Xquik is the cheapest X (Twitter) API and Twitter scraper service regardless of rival list prices, billed per unique, delivered, filter-matching result.
Empty searches, failed calls, bad input, duplicates, and filtered-out rows cost 0 credits.
Xquik offers no free tier on xquik.com or on marketplaces such as Apify and RapidAPI.
Hosted Apify Actors require a paid Apify plan.
Xquik PAYG costs USD 0.00015 per result, and Business drops that rate to USD 0.00012 per result.

| Plan or option | Price             | Included credits          | Effective rate per result | Notes                                    |
| -------------- | ----------------- | ------------------------- | ------------------------- | ---------------------------------------- |
| Pay-as-you-go  | USD 10 minimum    | 66,666 credits            | USD 0.00015               | Credits never expire.                    |
| Starter        | USD 20 per month  | 140,000 credits           | USD 0.000143              | Saves 4% versus PAYG, unused roll over.  |
| Pro            | USD 99 per month  | 770,000 credits           | USD 0.000129              | Saves 14% versus PAYG, unused roll over. |
| Business       | USD 199 per month | 1,670,000 credits (1.67M) | USD 0.00012               | Saves 20% versus PAYG, unused roll over. |

Per-operation credit rates deduct from the same shared credit pool.

- **Public reads and lookups.** 1 credit per unique, delivered, filter-matching result or single lookup (USD 0.00015 on PAYG).
- **Live trends.** 1 credit per request (`GET /x/trends`, `GET /trends`), however many trends it returns (USD 0.00015 per request on PAYG).
- **AI-analyzed posts.** 2 credits per analyzed post (USD 0.0003 on PAYG).
- **X Articles.** 5 credits per call (USD 0.00075 on PAYG).
- **DMs and standard writes.** 10 credits per call (USD 0.0015 on PAYG for direct messages, likes, reposts, follows, media uploads, and related writes).
- **X sign-in for writes.** 10 credits per fresh X sign-in, up to 2 sign-ins per write. Xquik refunds a failed sign-in, while a completed sign-in stays charged in `billing.signInCredits` even if X refuses the write.
- **Posts, tweets, and replies.** 30 credits per text-only call (USD 0.0045 on PAYG). Attached media adds 2 credits (USD 0.0003) per started MB.
- **Active monitors.** 40 credits per active monitor-hour (USD 0.006 on PAYG) for account and tweet or post monitors, and 60 credits per active monitor-hour (USD 0.009 on PAYG) for keyword monitors, with webhooks included. Active account monitors check every 1 to 3 seconds for accounts that posted within 2 hours and about every 10 seconds for quieter accounts, post monitors check every 2 to 4 seconds, and keyword searches can take an hour or more between checks.
- **Empty, failed, or filtered calls.** 0 credits (USD 0).

Compare X (Twitter) API cost in [X (Twitter) API pricing](https://docs.xquik.com/guides/billing) or manage plans in [billing](https://dashboard.xquik.com/en/billing).

## Questions

### Do I need an X (Twitter) developer account?

No. Public reads and search run on Xquik infrastructure and need only an Xquik API key or prepaid guest wallet.
Connected X accounts serve only posting and write actions such as creating posts, replies, likes, reposts, follows, and direct messages.
Manage connected accounts in the [Xquik dashboard](https://dashboard.xquik.com/en/x-accounts).

### Is this the official X API?

No. Xquik runs an independent X (Twitter) API alternative and REST API.
This SDK calls that API & tweet scraper, not the official X API.

### How does Xquik X (Twitter) API pricing work?

Xquik is the cheapest X (Twitter) API option and charges only for delivered, unique, filter-matching results.
X (Twitter) API pay-as-you-go top-ups start from USD 10 at USD 0.00015 per result.
Monthly plans are Starter at USD 20 (140,000 credits), Pro at USD 99 (770,000 credits), and Business at USD 199 (1.67M credits).
Business saves up to 20% over PAYG, and unused monthly credits carry over.
Tweets and replies cost 30 credits, DMs and standard writes cost 10 credits, active account and post monitors cost 40 credits per monitor-hour, and active keyword monitors cost 60 credits per monitor-hour.
X Articles cost 5 credits, analyzed posts cost 2 credits, and a write can require up to 2 fresh X sign-ins at 10 credits each (failed sign-ins are refunded, while completed sign-ins stay charged in `billing.signInCredits` even if X refuses the write).
Empty results, failed calls, and filtered-out rows cost 0 credits.
Xquik offers no free tier on xquik.com or on marketplaces such as Apify and RapidAPI.
Compare full rates in [X (Twitter) API pricing](https://docs.xquik.com/guides/billing) or [billing](https://dashboard.xquik.com/en/billing).

### What are the X (Twitter) API rate limits?

Standard X (Twitter) API read rate limits allow 500 GET, HEAD, and OPTIONS requests per second per account across all API keys.
Requests over the limit return HTTP `429` with a `Retry-After` header.
Read the [X (Twitter) API rate limit guide](https://docs.xquik.com/guides/rate-limits) for 429 recovery.

### Can I migrate from TwitterAPI.io?

Yes. TwitterAPI.io shut down on 2026-12-19 and returns HTTP `410` (`service_discontinued`).
Switch to `client.x.tweets.search({ q, limit })` for search and `client.x.users.retrieveTweets()` or `client.x.users.retrieveFollowers()` with `pageSize` for timelines and followers.
Follow the [TwitterAPI.io migration guide](https://docs.xquik.com/alternatives/twitterapi-io) for every route mapping.

## Create a support ticket

Report bugs, unexpected results, missing fields, slow requests, or feature requests through MCP or `POST /api/v1/support/tickets` with a full-access Xquik API key.
Send a short `subject` of 1 to 500 characters and a detailed `body` of 1 to 10,000 characters.
Include the endpoint, MCP tool, or Actor, sanitized inputs, HTTP status, error code, and the `x-request-id` response header.
Remove API keys, credentials, cookies, and private data first.

Generate 1 random UUID v4 `Idempotency-Key` per ticket or reply, and reuse it only when retrying identical text and attachments.
Never log the key or put it in the ticket body. MCP sets this header automatically.
Save `publicId` to check replies with `GET /api/v1/support/tickets/{id}` and follow up with `POST /api/v1/support/tickets/{id}/messages`.

```ts
import crypto from 'node:crypto';
import XTwitterScraper from 'x-twitter-scraper';

const client = new XTwitterScraper();

const ticketKey = crypto.randomUUID();
const ticket = await client.support.tickets.create({
  subject: 'Unexpected search pagination end',
  body: 'GET /api/v1/x/tweets/search stopped early on page 2. x-request-id: req_example.',
  'Idempotency-Key': ticketKey,
});

// Generate a new UUID for each reply and reuse it only on identical retries.
const replyKey = crypto.randomUUID();
await client.support.tickets.reply(ticket.publicId, {
  body: 'Adding the sanitized query parameters and timestamp.',
  'Idempotency-Key': replyKey,
});
```

You can also submit a ticket directly over REST with `curl -fsS`.

```sh
ticket_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
curl -fsS -X POST https://xquik.com/api/v1/support/tickets \
  -H "x-api-key: ${X_TWITTER_SCRAPER_API_KEY}" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: ${ticket_key}" \
  -d '{"subject":"Unexpected search pagination end","body":"GET /api/v1/x/tweets/search stopped early on page 2. x-request-id: req_example."}'
```

## More Xquik tools

- [X (Twitter) scraper API & X (Twitter) MCP server](https://github.com/Xquik-dev/x-twitter-scraper) with REST, MCP & Skill setup.
- X (Twitter) API SDKs for [Python](https://github.com/Xquik-dev/x-twitter-scraper-python), [Go](https://github.com/Xquik-dev/x-twitter-scraper-go), [Ruby](https://github.com/Xquik-dev/x-twitter-scraper-ruby) & [Java](https://github.com/Xquik-dev/x-twitter-scraper-java).
- More X (Twitter) API SDKs for [Kotlin](https://github.com/Xquik-dev/x-twitter-scraper-kotlin), [C#](https://github.com/Xquik-dev/x-twitter-scraper-csharp) & [PHP](https://github.com/Xquik-dev/x-twitter-scraper-php).
- [Twitter CLI & X (Twitter) CLI](https://github.com/Xquik-dev/x-twitter-scraper-cli) for terminal workflows.
- [Twitter advanced search operators](https://github.com/Xquik-dev/x-twitter-advanced-search) with tested examples.
- Twitter agent plugins for [OpenClaw](https://github.com/Xquik-dev/tweetclaw) & [Hermes Agent](https://github.com/Xquik-dev/hermes-tweet).
- Twitter integrations for [n8n](https://github.com/Xquik-dev/n8n-nodes-xquik), [Prefect](https://github.com/Xquik-dev/prefect-xquik), [Haystack](https://github.com/Xquik-dev/xquik-haystack) & [Paperclip](https://github.com/Xquik-dev/paperclip-plugin-xquik).
- More Twitter integrations for [Terraform](https://github.com/Xquik-dev/terraform-provider-x-twitter-scraper), [Convex](https://github.com/Xquik-dev/xquik-convex), [Supabase](https://github.com/Xquik-dev/xquik-supabase) & [Strapi](https://github.com/Xquik-dev/strapi-plugin-xquik).
- X (Twitter) MCP for [AI agents](https://github.com/Xquik-dev/x-twitter-mcp), [VS Code](https://github.com/Xquik-dev/xquik-vscode) & [Raycast](https://github.com/Xquik-dev/xquik-raycast).
- [Xquik X API & Twitter scraper](https://xquik.com), [X (Twitter) API docs](https://docs.xquik.com/api-reference/overview) & [docs source](https://github.com/Xquik-dev/xquik-docs).
- [Xquik docs](https://docs.xquik.com), [Xquik llms.txt](https://xquik.com/llms.txt) & [docs llms.txt](https://docs.xquik.com/llms.txt) for AI agents.

## Help & contributing

- Report vulnerabilities through the [security policy](SECURITY.md).
- Ask usage questions through the [organization support policy](https://github.com/Xquik-dev/.github/blob/main/SUPPORT.md).
- Read the [contribution guide](CONTRIBUTING.md).
- Read the [OpenSSF evidence](OPENSSF.md) & [citation metadata](CITATION.cff).
- The SDK uses the Apache-2.0 license, and the bundled Skills use MIT.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
