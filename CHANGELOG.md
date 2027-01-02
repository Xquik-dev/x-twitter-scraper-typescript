# Changelog

## 0.24.2 (2027-01-02)

[Compare v0.24.1...v0.24.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.24.1...v0.24.2).

This patch release updates the README, package description, keywords, and bundled skill docs with clearer wording for X (Twitter) reads. No API behavior changed.

## 0.24.1 (2027-01-02)

[Compare v0.23.1...v0.24.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.23.1...v0.24.1).

Version `0.24.0` was tagged while GitHub Actions was disabled and was never published to npm. This release publishes all `0.24.0` changes to npm, stopping retried write requests from sending duplicate actions, checking request URL origins before adding credentials, adding the `x_video_too_long` error code, updating monitor billing types, and updating `minimatch`.

### Bug fixes

- Write requests did not send an `Idempotency-Key` header by default, so automatic retries after a network error or timeout could repeat the same write action. Non-GET requests now send a plain 36-character lowercase UUID v4 `Idempotency-Key` header by default and reuse that key across automatic retries. Caller-supplied keys are kept as given.
- Request preparation now checks that each request URL uses `http` or `https`, has no embedded userinfo, and matches the configured `baseURL` origin before adding authentication headers or calling `fetch`. Invalid or cross-origin request URLs throw a client error without echoing raw URLs.
- Update `minimatch` to `11.0.31` to address GHSA-p9q2-3w37-w9wr.

### Features

- Add `x_video_too_long` to `Error.Code` and `LegacyErrorCode` for videos that exceed the X (Twitter) length limit.
- `AccountRetrieveResponse.monitorBilling` adds optional `creditsPerMonitorHour` with hourly credit rates for `account`, `keyword`, and `post` monitors. `creditsPerActiveMonitorHour` and `creditsPerActiveMonitorDay` widen from literal `'30'` and `'720'` types to `string` to match the 40 and 60 credits per hour monitor rates.

## 0.24.0 (2027-01-02)

[Compare v0.23.1...v0.24.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.23.1...v0.24.0).

This release stops retried write requests from sending duplicate actions, checks request URL origins before adding credentials, adds the `x_video_too_long` error code, updates monitor billing types, and updates `minimatch`.

### Bug fixes

- Write requests did not send an `Idempotency-Key` header by default, so automatic retries after a network error or timeout could repeat the same write action. Non-GET requests now send a plain 36-character lowercase UUID v4 `Idempotency-Key` header by default and reuse that key across automatic retries. Caller-supplied keys are kept as given.
- Request preparation now checks that each request URL uses `http` or `https`, has no embedded userinfo, and matches the configured `baseURL` origin before adding authentication headers or calling `fetch`. Invalid or cross-origin request URLs throw a client error without echoing raw URLs.
- Update `minimatch` to `11.0.31` to address GHSA-p9q2-3w37-w9wr.

### Features

- Add `x_video_too_long` to `Error.Code` and `LegacyErrorCode` for videos that exceed the X (Twitter) length limit.
- `AccountRetrieveResponse.monitorBilling` adds optional `creditsPerMonitorHour` with hourly credit rates for `account`, `keyword`, and `post` monitors. `creditsPerActiveMonitorHour` and `creditsPerActiveMonitorDay` widen from literal `'30'` and `'720'` types to `string` to match the 40 and 60 credits per hour monitor rates.

## 0.23.1 (2026-12-24)

This patch release updates request-body handling on redirects to another scheme, host, or port and checks API keys when the client is built. An API key or bearer token that contains a line break or another character HTTP headers reject inside it throws `XTwitterScraperError` when the client is built rather than on the first request, while leading and trailing white space and line breaks are ignored.

- Leading and trailing whitespace and line breaks on an API key or bearer token are ignored, so keys read from files work. A line break or another character rejected by HTTP headers inside the value throws `XTwitterScraperError` when constructing the client, before any request is sent.
- On a redirect to another scheme, host, or port, PUT, PATCH, and DELETE requests with a body throw `APIConnectionError` on HTTP 301, 302, 307, and 308, and POST requests with a body throw `APIConnectionError` on HTTP 307 and 308, without sending the redirected request. HTTP 303 turns any request into a bodyless GET, HTTP 301 and 302 do so for POST, and redirects to the same address or requests without a body are followed as before.

## 0.23.0 (2026-12-23)

This release updates HTTP redirect handling and metadata logging, preserves CommonJS default and named exports for `require('x-twitter-scraper')`, adds webhook delivery replay, expands compose generation and writing steps, and aligns types with strict TypeScript and the live OpenAPI specification.

### Breaking changes

- Clients configured with a custom `baseURL` starting with `http://xquik.com` or `https://www.xquik.com` must use `https://xquik.com/api/v1`. Requests sent to those addresses throw `AuthenticationError` (HTTP 401). The default base URL is not affected.
- `APIPromise`'s `then` and `catch` pass the rejection reason as `unknown`, not `any`. Narrow it before reading its fields, for example with `err instanceof XTwitterScraper.APIError`.

### Breaking type changes

- TypeScript 5.7 or later is required when `skipLibCheck` is `false`. Root-loaded declaration files now use `Uint8Array<ArrayBuffer>` (TypeScript 5.7+), `AsyncIterable<Item, unknown, undefined>` (TypeScript 5.6+), and `export type *` (TypeScript 5.0+).
- `ComposeCreateResponse` now has 5 union variants: `ComposePrepareResult`, `ComposeRefineResult`, `ComposeScoreResult`, `ComposeWritingResult`, and `ComposeGenerationResult`. `ComposeWritingResult` has no `nextStep`. Callers that read `response.nextStep` without narrowing the result type stop compiling. Narrow the response first, for example with `'nextStep' in response` or `'step' in response`.
- Exhaustive checks on `ComposeCreateParams['step']` must handle the 6 added steps: `generate`, `reply`, `quote`, `humanize`, `thread`, and `hooks`.
- `KeywordMonitor.eventTypes`, `KeywordCreateParams.eventTypes`, and `KeywordUpdateParams.eventTypes` now use the 10 post events in `KeywordEventType` instead of `EventType`. Keep `EventType` for account monitors.
- `DraftListResponse.drafts` now uses `DraftDetail`, which adds required `updatedAt`, and `XAccountConnectionChallenge` adds required `challengeId`. Code that builds either object by hand must set those fields.
- `Error.Code` adds 9 codes: `invalid_language`, `invalid_league`, `invalid_game_id`, `unsupported_league`, `game_not_found`, `unsupported_cursor_parameter`, `x_account_connect_permission_required`, `x_account_mismatch`, and `x_username_taken`. Exhaustive checks on `Error.Code` need cases for them.
- `Stream`'s async iterator types its return value as `unknown` and the value `next` takes as `undefined`, where both were `any`. `for await` loops compile as before.
- `fetchOptions` takes the options your runtime's global `fetch` accepts. Its type no longer changes with how your packages are installed, and it no longer accepts `node-fetch`'s `agent`.
- If TypeScript loads the DOM lib in a Node project, `fetchOptions` rejects undici's `dispatcher`. TypeScript loads the DOM lib when `lib` is unset. Set a proxy there with undici's `setGlobalDispatcher`.
- `EmbeddedTweet`, `TweetDetail`, and `Event.MonitorPost` extend `SearchTweet`, and `EventDetail.MonitorPost` aliases `Event.MonitorPost`. Every type and field reads as before. Sub-types such as `TweetDetail.Article` alias the `SearchTweet` sub-types, so declaration merges go on the `SearchTweet` sub-type.

### Features

- `client.webhooks.replay` replays deliveries for an active signed HTTPS webhook within a 30-day `from` and `to` window. Pass `status` as `'exhausted'`, `'delivered'`, or `'all'`, with optional `eventTypes`, in `WebhookReplayParams`. The method returns `WebhookReplayResponse` with the `queued` count.
- `client.compose.create` adds the `generate`, `reply`, `quote`, `humanize`, `thread`, and `hooks` steps. `ComposeCreateParams` adds `generate`, `candidateCount`, `count`, `targetText`, and `tweetId`. `ComposeCreateResponse` adds `ComposeWritingResult` and `ComposeGenerationResult` with verified drafts, `detectorScores`, `voiceGate` results, and `creditsCharged`.
- `client.x.tweets.list` adds optional `failed_ids` and `unprocessed_ids` to `TweetListResponse`. `failed_ids` lists posts that failed to load, and `unprocessed_ids` lists posts skipped when credits ran out. Neither costs credits.
- `Community.CommunityMemberPreview` adds optional `username` on community member previews when X returns it.
- `client.x.tweets.listTop` accepts `'X-Xquik-Page-Budget-Ms'`, such as `9000` for a 9-second wait. Use `next_cursor` to continue a partial page.
- Paginated responses, analysis responses, and errors add optional `next_step`. Error bodies also add parameter and permission details, skipped post entries, and `reason` and `next_step` on structured errors.
- `UserProfile` adds optional `workExperience` as `Array<UserProfile.WorkExperience>`.
- Detailed post events in `EventDetail` add `postId`, `postUrl`, `authorId`, and `authorUsername`. Failed account connection attempts add optional `retryAfterMs`.

### Changes

- CommonJS callers can call `require('x-twitter-scraper')` directly or with `new`, and destructure every named export such as `const { XTwitterScraper } = require('x-twitter-scraper')`.
- The client now handles up to 20 redirects to `http:` and `https:` addresses without resending streamed request bodies. Redirects to a different address omit the headers tied to the configured address, `fetchOptions.redirect` with `'manual'` or `'error'` works as before, and redirects in browser environments end with an `APIError`.
- HTTP and stream logs emit structured metadata, showing values for standard headers such as `content-type` and `x-request-id` while masking other header values, query values, and redirect paths as `***`. Request bodies, response bodies, custom fetch options, error messages, and raw stream messages are omitted.
- `Stream.toReadableStream()` returns `ReadableStream<Uint8Array>`. `Stream.fromReadableStream()` takes a stream of `Uint8Array`, `ArrayBuffer`, or string chunks.
- When an error response's JSON body is `null`, `APIError.error` is `undefined`, matching an empty body.
- A streamed request body or file upload with a chunk that is not a `Uint8Array` fails with a `TypeError` that names the chunk's type.
- Request bodies and `toFile` copy a view over a `SharedArrayBuffer` into a plain `ArrayBuffer` before sending it.
- On an edge runtime with no `process` global, building a request threw a `TypeError`. The SDK now sends `X-Stainless-Runtime-Version: unknown` there.
- `withOptions` throws an `XTwitterScraperError` when a subclass constructor returns an instance of another class.
- `APIError.error` is typed `string | number | boolean | object | undefined`, not `Object | undefined`. Code and subclasses that type it as `Object` still compile.
- When the SDK wraps a thrown value that is not an `Error` and cannot be written as JSON, the message names its type, such as `[object Object]`. It no longer calls the value's own `toString`.

### Bug fixes

- `defaultHeaders` given as a `Headers` object or as header pairs were dropped when `X_TWITTER_SCRAPER_CUSTOM_HEADERS` was set. The client now sends both.
- A negative `maxRetries` retried a failed request without end. The client now treats it as `0`.
- A `symbol` value in a multipart form threw a `TypeError` while the SDK built its error message. It now fails with the SDK's own message, which names the value.
- A subpath that ends in `.js` or `.mjs`, such as `x-twitter-scraper/client.js`, loads the ES module build for `import` and the CommonJS build for `require`. Each subpath now gives the same classes as the package root in both module systems.

### Chores

- The `tsconfig.json` shipped in `src/` now matches the strict settings the SDK builds with. Editors that open the SDK source through declaration maps no longer flag the old `moduleResolution: node` setting, which TypeScript 6 deprecated.
- `bin/release-local` signs an SLSA provenance statement as `<archive>.intoto.jsonl` with `cosign attest-blob`, verifies it with `cosign.pub`, limits the signing key to `cosign attest-blob`, and uploads the package archive and verified provenance to a draft GitHub release before publishing that GitHub release.
- `.github/workflows/publish-npm.yml` publishes tagged `v*` releases to npm with provenance through npm OIDC trusted publishing, with no static `NPM_TOKEN`.

## 0.22.0 (2026-11-24)

[Full changelog from v0.21.0 to v0.22.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.21.0...v0.22.0)

This release gives slow API reads more time to answer and adds 2 fields the API added. A client built with no `timeout` now waits up to 80 seconds for a response before it throws a timeout error. `FootballScheduleGame` gains the required `rankings`, so code that builds a game by hand must set it.

- Requests now time out after 80 seconds by default, up from 60, since some API reads take longer than a minute to answer. A `timeout` you pass works as before.
- Posts return `communityUnavailable` when X shows no Community for the post and names a reason. Its `reason` holds X's words.
- `client.x.sports.listGames` returns `rankings` on each game, the teams X ranks in its college football poll as `FootballPollRanking`. It's empty when X ranks neither team, & for the NFL.

## 0.21.0 (2026-11-18)

[Full changelog from v0.20.0 to v0.21.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.20.0...v0.21.0)

This release adds X connect links, which you can create, read, revoke and list, each naming the API key that made it. It also adds the analysis sources and filters, the follower audit, the bookmark, block & mute writes, the monitor upsert and the fields the API added since 0.20.0. `client.x.accounts.reauth` now returns the same 3 answers as `create`, so check `status` before you read `xUsername`. `client.x.tweets.search`, `retrieveTweets`, `retrieveReplies` and `retrieveMedia` now return a union of the plain page and its filtered forms, so on TypeScript before 5.2 an array method such as `tweets.reduce` on the result needs the page narrowed first. `ContextAvailability.media`, write records' `action`, `Error.code`, the replies stop reasons and the extraction tool types gain values, so a `switch` that handles every value needs a case for each. Code that builds response objects by hand must set the new required fields. The analysis responses gain `unprocessed_ids`. The batch user and batch tweets responses gain `not_found_ids` and `suspended_ids`, and the batch tweets response also gains `protected_ids`. `ExtractionJob` and the accepted `extractions.run` response gain `url`. A community `creator` always carries `verified`. Media download items gain `posterUrl` and `qualities`, and user insights samples gain `read`. The other changes add methods, parameters and optional fields.

- The 6 `x.analysis` methods take `threadOf`, `repliesBy`, `mediaBy` & `likedBy` to analyze 1 post's thread or 1 account's replies, media or likes. Send no other posts or search with them. `usernames`, `listIds` & `queries` analyze several accounts, Lists or searches as 1 search.
- Each `x.analysis` response returns `unprocessed_ids`, the posts or texts the time ran out for. Send them again in `tweetIds` or `texts`. They cost nothing. `tweetIds` & `texts` take as many items as the body holds.
- Tweets & users pages add `endReason`, present on a last page that X cut short. `'stalled'` means X returned no new results 2 times in a row, 30 s apart, so the list may hold more. Read it again later without `cursor`.
- `client.x.accountConnectionLinks.list` pages through your connect links, newest first, as `AccountConnectionLinkListResponse`. Pass `nextCursor` back as `cursor` while `hasMore` is true. Each link's `apiKeyId` shows which key made it, so you can find and revoke the links a leaked key made.
- `XAccountConnectionLink` & `AccountConnectionLinkCreateResponse` carry `apiKeyId`, the API key that made the link, or `null` when a dashboard session made it. A link stops while that key is paused and ends once it's revoked.
- `client.x.users.retrieveBatch` returns `not_found_ids` & `suspended_ids`, and `retrieveBatchTweets` returns those & `protected_ids`. They split `unavailable_ids` by X's answer. `not_found_ids` holds accounts that were deactivated or deleted, `suspended_ids` the accounts X suspended, and `protected_ids` the users whose posts only approved followers see. Code that builds either response by hand must set them.
- `MonitorFollow.unavailableReason` says why X shows no account on a follow removal whose `reason` is `unavailable`. `not_found` means the account no longer exists, and `suspended` means X suspended it.
- The 6 `x.analysis` methods take `topic` & `imageShows`. An AI check keeps only posts about the topic or posts whose photos show it, and only kept posts are analyzed, at 2 credits each. Send one of the 2, not both.
- Each `x.analysis` response returns `topicFilter` or `imageFilter` with the cutoff & counts, present when the request sent that filter.
- `client.x.users.retrieveMentions` takes `ownThreads`. With `replies: 'exclude'`, `ownThreads: 'exclude'` also leaves out replies to the author's own posts.
- A tweets page adds `hiddenTimeline`, present on an empty last page when X shows the account's timeline to nobody, so the page doesn't mean the account posted nothing.
- Follower, following, verified follower, list member and list follower pages add `windowComplete`, present on the last page of an empty list whose profile counts 0 accounts in it.
- A community's `creator` always carries `verified`, also when it is a full profile.
- Replies diagnostics add the `reported_held` stop reason, which a strategy returns once the read holds every reply X reports.
- `client.x.bookmarks.list` & `client.x.getHomeTimeline` take `pageSize`, 1 to 100 items per page.
- `client.x.media.download` returns `noMediaTweetIds`, the posts with no media to save, & `failedTweetIds`, the posts Xquik couldn't read. Neither is charged.
- The 6 `x.analysis` methods take `images` in `analysis`. The AI reads up to 4 images per post at no extra cost, and `false` keeps it to the text.
- `ContextAvailability.media` returns `'images'` when the AI read the post's images. A `switch` that handles every value needs a case for it.
- `ExtractionJob` and the accepted `extractions.run` response return `url`, the job's dashboard page with every row as a file.
- `client.x.tweets.bookmark.create` & `delete` add & remove a bookmark through a connected X account. Only that account sees its bookmarks.
- `client.x.users.block.create` & `delete` block & unblock a user. A block removes follows both ways, and an unblock doesn't restore them.
- `client.x.users.mute.create` & `delete` mute & unmute a user. X doesn't tell the muted user.
- Write records' `action` gains `bookmark`, `unbookmark`, `block`, `unblock`, `mute` & `unmute`. A `switch` that handles every action needs a case for each.
- `MonitorFollow.followKind` says why a removed account is back, as `refollow` or `return`.
- Media download items return `posterUrl`, a video's cover image, & `qualities`, its MP4 sizes. Code that builds an item by hand must set both.
- Extraction results return `quotedMedia`, `quotedPost`, `quotedPossiblySensitive` & `possiblySensitive` with `outputPreset=flat`.
- `PostMonitor.authorAffiliate` returns the organization badge X shows beside the author's name.
- `monitors.posts.create` takes `isActive`. Send `false` to create the monitor paused.
- `q` is optional on `client.x.tweets.search` when `fromUser`, `keywords` or another field forms the search.
- Article reads return `unknownCounts`, the counts X did not send, so each 0 means unknown.
- Extraction results return `isDeleted` on a post its author deleted after Xquik saw it.
- `client.x.users.retrieveInsights` & `retrieveShadowban` take `limit`, the recent posts to read.
- Extraction tool types gain `user_affiliates`.
- `client.x.tweets.search`, `client.x.users.retrieveTweets`, `retrieveReplies` & `retrieveMedia` take `topic` & `imageShows`. An AI check keeps only posts about the topic or posts whose photos show it, and each kept post costs 2 credits.
- A filtered page returns `topicFilter` or `imageFilter` with the cutoff & counts, and each kept post its `topicScore` or `imageScore`. The 3 user reads return `FilterablePaginatedTweets` and `client.x.tweets.search` returns `TweetSearchResponse`, unions of the plain page and its filtered forms. Every field of `PaginatedTweets` reads the same, but on TypeScript before 5.2 an array method such as `tweets.reduce` needs the page narrowed first.
- `extractions.run` & `estimateCost` take `topic` & `imageShows`, and `ExtractionJob` returns the `topicFilter` or `imageFilter` it ran.
- `client.x.media.download` takes `imageShows` and returns `imageFilter`.
- `client.x.users.retrieveFollowerAudit` reads an account's newest followers and returns a `FollowerAudit`. Each follower gets 1 `FollowerClass` with its score & signals, and the report adds coverage, a quality grade, arrival bands, join cohorts, languages, places, top followers & the account's insights. Each follower read costs 1 credit, and the insights add 1.
- `Error.requiredScope` names the scope an API key needs when the API answers `insufficient_scope`, as `write`, `monitors`, `exports`, `billing` or `full`.
- `client.monitors.upsertByUsername` creates the monitor of an account or updates it, so the same call twice still leaves 1 monitor. `created` says which one ran.
- `client.x.accountConnectionLinks.create` makes a link to a page Xquik hosts, where a person connects an X account with no Xquik signup. `retrieve` reads the link & its status, and `delete` revokes it. Treat `url` as a secret, since it holds the token.
- `client.x.tweets.create` takes `media_ids`, the IDs that `client.x.media.upload` returns. Send `media` or `media_ids`, not both.
- `client.x.accounts.create` & `reauth` take `connection_attempt_id`, an ID you generate to read the attempt's status even if the response never reaches you. A finished attempt returns `accountId`.
- `client.x.accounts.reauth` now returns the same 3 answers as `create`. A sign-in still running or waiting on an email code no longer reads as an active account, so check `status` before you read `xUsername`.
- `client.x.media.download` returns `unprocessedTweetIds`, the posts Xquik had no time to read, at no charge. Send them again.
- A user insights sample adds `read`, the posts the read covered with reposts & the pinned post included. `posts` counts only those the averages used. Code that builds a sample by hand must set `read`.
- `Error.code` gains `media_not_uploaded`. A `switch` that handles every code needs a case for it.
- `bin/check-local` hands its run to the command `git config checklocal.runner` names, with the checkout path and its arguments, unless `CHECK_LOCAL_HERE=1`. `bin/release-local` runs its checks the same way.

## 0.20.0 (2026-11-04)

[Full changelog from v0.19.0 to v0.20.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.19.0...v0.20.0)

This release adds the shadowban check and the activity, top-up and reply fields the API added. Each write can also ask for its answer within a set time. `ActivityRecord.kind` gains 10 values, so a `switch` that handles every kind needs a case for each new one. `ShadowbanReport` and the insights response gain required fields. Code that builds them by hand must set them.

### Features

- `client.x.users.retrieveShadowban` runs 9 checks on 1 account. They cover search, suggestions, replies, reply locks and the timeline. They also cover engagement, the sensitive flag & withheld countries. The `ShadowbanReport` holds an `overall` verdict, `checkedAt` and each check's verdict, reason & evidence.
- `client.activity.retrieve` returns every activity kind, such as `billing`, `webhook_delivery` and `x_account_connection`, with their timestamps, such as `deliveredAt`, `nextRetryAt` and `pausedAt`.
- `client.credits.topupBalance` takes `returnPath`, the Xquik tool page to return to after Checkout.
- `client.x.tweets.getReplies` returns `unreachedReplies`, the count of replies the read hasn't reached yet.
- The 19 write methods, such as `client.x.tweets.create`, take a `Prefer` header. `wait=<seconds>` asks for the answer within that many seconds, up to 85. A write still running then answers 202 with its status link.
- Error codes gain the 10 codes the API added, such as `price_changed` and `x_community_creation_closed`. X takes no new Communities, so `client.x.communities.create` is deprecated. It answers `x_community_creation_closed` and charges nothing.
- `client.extractions.exportResults` takes `compare` & `change` to keep only the rows that differ from another run.
- Exports also filter accounts by `hasWebsite`, `location`, `joinedSince` & `joinedUntil`. `hideInactive` & `hideFake` drop inactive & fake-looking accounts.
- `client.x.tweets.search`, `client.extractions.run` & `client.extractions.estimateCost` take `textOnlyTerms`. It keeps posts whose text, link, card or quote holds 1 of the terms.
- `client.x.users.retrieveInsights` returns `medianViews`. Radar items return `metadata.sentiment` & `metadata.windows`.

### Chores

- `excluded-operations.json` lists the 4 OAuth 2.1 and 2 agent sign-up routes, since they live outside the SDK base URL.
- The dev tools resolve minimatch 11.0.4, which fixes GHSA-g3hv-75wg-m249, so `pnpm audit` passes again.

## 0.19.0 (2026-10-30)

[Full changelog from v0.18.0 to v0.19.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.18.0...v0.19.0)

This release adds the activity log reads and 3 game reads, for the roster, player props and posts. It also adds the API's new request and response fields. 4 response types gain required fields.

### BREAKING CHANGES

- Code that builds these response types by hand must set their new required fields. `SportsTeam` adds `recentGames`. `FootballPlayerXUser` adds `protected`, `superFollowEligible` and `labelType`. `PostMonitor` adds `media` and `baseline`. `CreditTopupBalanceResponse` adds `chargedCurrency` and `chargedMinorUnits`.

### Features

- `client.activity` adds 3 reads. `list` returns the account's activity rows. `retrieve` returns the full record of 1 write action, extraction or monitor change. `export` downloads the rows as a file.
- `client.x.sports` adds `retrieveRoster`, `retrievePlayerProps` and `listPosts`. Teams add `recentGames`, and a player's X account adds `protected`, `superFollowEligible` and `labelType`.
- Posts add `unknownFields`, `reactionContext.reactedToPost` and `media[].editedWithNativeEditor`. Post monitors add the author's avatar & badge, the post's media and the baseline counts. Affiliation labels add `auxiliaryLabels`.
- Top-ups and subscriptions take a `currency`, 1 of the 32 codes in the new `Currency` type, and return `chargedCurrency`. Top-ups also return `chargedMinorUnits`. `client.events.stream` sends `lookBack` and `include`. Downloads return the saved gallery `items`.
- With `outputPreset=flat`, each extraction result adds `verifiedType`, the account's Business, Government or Blue badge.
- `account.updateLocale` takes `ja`, `ko` and `zh`. Error codes gain `api_key_budget_reached`. Posts gain `liveEventContext`.

### Chores

- The tests run on Vitest, and `bin/check-local` runs `pnpm audit` with no exceptions. `bin/release-local` drops its second audit, since `bin/check-local` runs one just before it.
- The npm description opens with Twitter API & X API and names Xquik.

## 0.18.0 (2026-10-23)

[Full changelog from v0.17.0 to v0.18.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.17.0...v0.18.0)

This release adds a game's audience read and each team's season record.

### Features

- `client.x.sports.retrieveAudience` returns a game's live viewers, fan picks per team & the game chat's state.
- `SportsTeam` adds `record`, the team's wins, losses & ties this season. X sends it only in college football games.

## 0.17.0 (2026-10-23)

[Full changelog from v0.16.0 to v0.17.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.16.0...v0.17.0)

This release adds post monitors, NFL & college football reads, the Community analytics read, the `softIntervention` label and named models. 1 change breaks callers of `bulkRetry`.

### BREAKING CHANGES

- Callers now pass request options as the 2nd argument to `bulkRetry`, for example `bulkRetry({}, { timeout })`.

### Features

- `client.monitors.posts` adds post monitors with `create`, `retrieve`, `update`, `list`, `delete` and the hourly `retrieveMetrics`.
- Events carry `postId`, `postUrl`, `authorId` and `authorUsername` for post events, and `client.events.list` filters by `postMonitorId`.
- `client.x.sports` adds the NFL & college football reads `listGames`, `retrieveScoreboard`, `retrieveBoxScore` and `retrievePlays`.
- Every request sends `X-Xquik-SDK: js` beside the platform headers it already sends.
- Posts and embedded posts return `softIntervention`, the label X shows under a post whose reach it limits.
- `Error` adds 7 codes from the API, such as `topup_in_progress`, and names its code list `Error.Code`.
- Keyword monitors, Lists, List banners, trend locations, support receipts and user ID pages share named models. Old response type names stay as aliases.
- Communities add the analytics read through `x.communities.retrieveAnalytics()`.
- Posts and embedded posts name the counts X did not send in `unknownCounts`.
- Bulk retry can target specific accounts with `accountIds`.
- Embedded parent, quoted and retweeted posts carry every tweet field and the author.
- User identity verification adds optional `overrideVerifiedYear`, the year X shows as the start of verification in place of `verifiedSinceMsec`.
- Jobs, Spaces, broadcasts and Community Notes share named models. Old response type names stay as aliases.

### Chores

- `bin/check-local`, `bin/release-local`, the reproducible build check and the consumer types check remove their temp directory on any exit, including INT, TERM and HUP. Their steps write temp files inside that directory, so nothing stays under `TMPDIR`.

## 0.16.0 (2026-10-15)

[Full changelog from v0.15.0 to v0.16.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.15.0...v0.16.0)

### Features

- Monitors, webhooks and events take the follow event types `follower.added`, `follower.removed`, `profile.followers.changed` and `profile.following.changed`.
- Event data adds the shared `MonitorFollow` type with `followedAt`, `followedAtExact` and `reason`. Profile changes add `change`, and their values can be counts.
- User profiles add `profilePictureOriginal` and `redirectsToUsername`. Community member previews, job accounts, broadcasters, Space participants, search suggestions and Article authors add `profilePictureOriginal`.
- Mentions in tombstone and interstitial text add `screenName` and `text`.
- Paused account monitors can report `insufficient_credits`. Keyword monitors add `pausedAt` and `pausedReason`.
- `account.updateLocale()`, `drafts.create()` and `webhooks.create()` return `ignoredFields`. `drafts.create()` returns `DraftCreateResponse`, which is `DraftDetail` with that field.
- `x.media.upload()`, `x.profile.updateAvatar()` and `x.profile.updateBanner()` take a `file` upload. `x.media.upload()` also takes `is_long_video`, and `url` is optional on all 3.
- `support.tickets.create()` and `reply()` take up to 4 `attachments`.
- Relationship pages add the shared `UserListPage` type with `scanLimit`. `x.tweets.getReplies()` adds `partialBefore`.

### Bug fixes

- A multipart array repeats its field name, as the API reads it, instead of adding `[]` to it.
- Coverage pages mark `has_next_page` and `next_cursor` required, and reply pages mark `tweets` required, because the API always sends them.
- The compose multiplier type takes the text the API sends now and keeps the old text.

### Documentation

- The 8 deprecated filters on replies, likes, media and mentions say the API ignores them on those routes.

### Chores

- `bin/check-local` runs an API fields check after API coverage. It fails when a request or response field of an implemented operation differs from the API spec, unless `accepted-field-differences.json` lists it with a reason.

## 0.15.0 (2026-10-15)

[Full changelog from v0.14.0 to v0.15.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.14.0...v0.15.0)

### Features

- `x.getTrends()` takes `at` to read the stored trend list nearest a past time. Its response type adds `capturedAt` and `requestedAt`.
- `x.spaces.search()` takes `Live` and `Upcoming` as `queryType`. They read X's own Spaces search for Spaces on air now or scheduled.

## 0.14.0 (2026-10-15)

[Full changelog from v0.13.3 to v0.14.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.13.3...v0.14.0)

### Features

The SDK now covers 180 operations of the current API spec. These methods are new.

- `x.getTrendsHistory()` reads the trend lists X showed in a place over a range of time, stored every 5 minutes since 2026-10-13.
- `x.getNewsStoryVersions()` lists every version X wrote of a news story, oldest first.
- `x.communityNotes.retrieveContributor()` reads a contributor's note & rating counts. `listContributorNotes()` lists their notes with the posts they are on. `listContributorDeletedNotes()` lists the notes they deleted.

## 0.13.3 (2026-10-14)

[Full changelog from v0.13.2 to v0.13.3](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.13.2...v0.13.3)

### Documentation

- The README uses sentence case headings, active voice and whole sentences. Its facts, links and legal lines stay the same.

## 0.13.2 (2026-10-14)

[Full changelog from v0.13.1 to v0.13.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.13.1...v0.13.2)

### Documentation

- The 3 bundled Skills and their references have no colon or semicolon in any sentence.
- `api.md`, the contributing guide and the security policy follow the same rule.

### Chores

- The package builds and checks its types with TypeScript 7.

## 0.13.1 (2026-10-13)

[Full changelog from v0.13.0 to v0.13.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.13.0...v0.13.1)

### Documentation

- The README title is now "X API & Twitter API TypeScript SDK by Xquik".
- The README says near the top what Xquik is, how it bills and that it is not affiliated with X Corp.
- README sentences that introduce code now end with a full stop.

### Chores

- Source files no longer carry the code generator's comment.
- The prefix of the idempotency key that the client can generate is now `xquik-node-retry-`. The client never sends that key by default, so no request changes.

## 0.13.0 (2026-10-13)

Full Changelog: [v0.12.4...v0.13.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.12.4...v0.13.0)

### Features

The SDK now covers 175 operations of the current API spec. These methods are new:

- Events: `events.stream()` streams monitor events as server-sent events.
- Extractions: `extractions.cancel()` cancels an extraction.
- Webhooks: `webhooks.createTelegramLink()` returns a link that connects a Telegram chat.
- X: `x.autocompleteSearch()`, `x.getHashflags()`, `x.getTrendLocations()` and `x.searchPlaces()` read search suggestions, hashflags, trend locations and places.
- Analysis: `x.analysis.brand()`, `classify()`, `marketSignals()`, `news()`, `sentiment()` and `viralScore()` analyze posts with AI.
- Tweets: `x.tweets.checkRepost()`, `embed()`, `getHiddenReplies()`, `getInsights()`, `getRetweeterIds()`, `getSubtitles()`, `listTop()`, `resolveLinks()` and `translate()` read more about tweets.
- Users: `x.users.retrieveAffiliates()`, `retrieveArticles()`, `retrieveBatchTweets()`, `retrieveFollowerIds()`, `retrieveFollowingIds()`, `retrieveHighlights()`, `retrieveInsights()`, `retrieveListMemberships()`, `retrieveLists()`, `retrieveLive()`, `retrieveSimilar()`, `retrieveSubscriptions()` and `translateBio()` read more about users.
- Jobs: `x.jobs.retrieve()`, `listLocations()` and `search()` read public X job listings.
- Direct messages: `x.dm.deleteMessage()` deletes a DM from the account's side.
- Communities: `x.communities.find()`, `listPopular()`, `listSuggested()`, `listTopics()` and `searchMembers()` find communities and members. `x.communities.media.list()` lists a community's media tweets.
- Lists: `x.lists.retrieve()` and `retrieveSearch()` read and search X Lists.
- Broadcasts: `x.broadcasts.retrieve()` reads an X broadcast.
- Spaces: `x.spaces.retrieve()`, `retrieveReplay()` and `search()` read and search X Spaces.

### Changes

- Existing methods take the current parameters, response fields, prices and descriptions. Read methods accept `fields` and `omit`.
- 12 methods now take an optional params object before the request options. See [Upgrading from 0.12](#upgrading-from-012).
- `x.users.retrieveBatch()` params are now optional. Existing calls keep working.
- `x.accountConnectionChallenges.submit()` returns a renewed challenge or the account. `extractions.run()` returns a dry-run estimate or the accepted job.
- `minFaves` stays as a deprecated alias of `minLikes`. Filters the spec dropped from replies, likes, media and mentions reads stay as deprecated fields.
- `XAccount` and `XAccountDetail` drop a field the API no longer returns.

### Upgrading from 0.12

Calls that pass no request options need no change. If you pass request options to one of these 12 methods, pass `{}` or your params first:

```ts
// 0.12.x
const monitors = await client.monitors.list({ timeout: 5_000 });
const tweet = await client.x.tweets.retrieve('1234567890', { maxRetries: 0 });

// 0.13.0
const monitors = await client.monitors.list({}, { timeout: 5_000 });
const tweet = await client.x.tweets.retrieve('1234567890', {}, { maxRetries: 0 });

// 0.13.0, with the new params
const page = await client.monitors.list({ limit: 50 }, { timeout: 5_000 });
```

TypeScript reports the old call as an error, so the compiler finds every call to change.

| Method                          | 0.12.x                          | 0.13.0                                  |
| ------------------------------- | ------------------------------- | --------------------------------------- |
| `monitors.list()`               | `list(options?)`                | `list(query?, options?)`                |
| `monitors.keywords.list()`      | `list(options?)`                | `list(query?, options?)`                |
| `styles.list()`                 | `list(options?)`                | `list(query?, options?)`                |
| `webhooks.list()`               | `list(options?)`                | `list(query?, options?)`                |
| `webhooks.listDeliveries()`     | `listDeliveries(id, options?)`  | `listDeliveries(id, query?, options?)`  |
| `support.tickets.list()`        | `list(options?)`                | `list(query?, options?)`                |
| `x.accounts.list()`             | `list(options?)`                | `list(query?, options?)`                |
| `x.bookmarks.retrieveFolders()` | `retrieveFolders(options?)`     | `retrieveFolders(query?, options?)`     |
| `x.communities.retrieveInfo()`  | `retrieveInfo(id, options?)`    | `retrieveInfo(id, query?, options?)`    |
| `x.getArticle()`                | `getArticle(tweetID, options?)` | `getArticle(tweetID, query?, options?)` |
| `x.tweets.retrieve()`           | `retrieve(id, options?)`        | `retrieve(id, query?, options?)`        |
| `x.users.retrieve()`            | `retrieve(id, options?)`        | `retrieve(id, query?, options?)`        |

## 0.12.4 (2026-08-21)

Full Changelog: [v0.12.3...v0.12.4](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.12.3...v0.12.4)

### Documentation

- Tighten SDK and packaged Skill copy.

## 0.12.3 (2026-08-21)

Full Changelog: [v0.12.2...v0.12.3](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.12.2...v0.12.3)

### Documentation

- remove obsolete operation-named MCP type pages
- align bundled MCP guidance with the 2-tool hosted server
- simplify SDK and contribution copy

## 0.12.2 (2026-08-20)

Full Changelog: [v0.12.1...v0.12.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.12.1...v0.12.2)

### Documentation

- refine public TypeScript SDK text ([ef08541](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/ef085416c97354686f981f2c1257702689f4e79f))

## 0.12.1 (2026-08-18)

Full Changelog: [v0.12.0...v0.12.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.12.0...v0.12.1)

### Chores

- refresh compatible TypeScript tooling ([#56](https://github.com/Xquik-dev/x-twitter-scraper-typescript/issues/56)) ([d21067f](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/d21067f13335c3294041fc21c841cf032ebec99e))

## 0.12.0 (2026-08-12)

Full Changelog: [v0.11.0...v0.12.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.11.0...v0.12.0)

### Features

- **api:** sync public contracts ([6ee4ea5](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/6ee4ea56d3691d6d28622c45bb0e771e0ca0af67))

## 0.11.0 (2026-08-11)

Full Changelog: [v0.10.0...v0.11.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.10.0...v0.11.0)

### Features

- **api:** api update ([97691ba](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/97691ba89f505ea4ed1815e0ec0d367f952e03a7))

## 0.10.0 (2026-08-11)

Full Changelog: [v0.9.0...v0.10.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.9.0...v0.10.0)

### Features

- **api:** api update ([f947f38](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/f947f38644ae806c6e144adf522c0f1e22014cd3))

## 0.9.0 (2026-08-11)

Full Changelog: [v0.8.4...v0.9.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.8.4...v0.9.0)

### Features

- **api:** api update ([e991b5d](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/e991b5dccb5947344e040da0f9cfcebbeb9e124a))

## 0.8.4 (2026-08-11)

Full Changelog: [v0.8.3...v0.8.4](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.8.3...v0.8.4)

### Bug Fixes

- target repository for release asset uploads ([afc1b32](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/afc1b326f738e4013f16cc9477a8ebe8316000cb))

## 0.8.3 (2026-08-11)

Full Changelog: [v0.8.2...v0.8.3](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.8.2...v0.8.3)

### Chores

- **deps:** bump pnpm/action-setup from 6.0.9 to 6.0.10 ([#48](https://github.com/Xquik-dev/x-twitter-scraper-typescript/issues/48)) ([923c673](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/923c6739dbcdfc47ce2ad9c561363792146f173f))

## 0.8.2 (2026-08-11)

Full Changelog: [v0.8.1...v0.8.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.8.1...v0.8.2)

### Chores

- **deps:** bump ossf/scorecard-action from 2.4.3 to 2.4.4 ([#33](https://github.com/Xquik-dev/x-twitter-scraper-typescript/issues/33)) ([3eda594](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/3eda594f4649f5046aaf8f9f6bfd7bd30ae9a066))

## 0.8.1 (2026-08-03)

Full Changelog: [v0.8.0...v0.8.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.8.0...v0.8.1)

## 0.8.0 (2026-07-31)

Full Changelog: [v0.7.1...v0.8.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.7.1...v0.8.0)

### Features

- **api:** align reply extraction contracts ([986132c](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/986132c28a0059bde23d727c323b99fec6ef4a60))

## 0.7.1 (2026-07-30)

Full Changelog: [v0.7.0...v0.7.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.7.0...v0.7.1)

### Documentation

- refresh bundled Skill audit evidence ([821b5c2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/821b5c29f987822970505e4ede777fc81fabaf4f))
- sync MCP 2026 Skill ([db5ba8d](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/db5ba8de038019e8d020510c2f7398d90a8ec767))

## 0.7.0 (2026-07-29)

Full Changelog: [v0.6.2...v0.7.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.6.2...v0.7.0)

### Features

- **api:** api update ([88d6bd0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/88d6bd0144e12dbe9137181104795e0cd26cb44e))
- **api:** api update ([8dd7565](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/8dd7565b670085b6ad7c09fc6dbcae0352aba9b7))

## 0.6.2 (2026-07-24)

Full Changelog: [v0.6.1...v0.6.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.6.1...v0.6.2)

## 0.6.1 (2026-07-24)

Full Changelog: [v0.6.0...v0.6.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.6.0...v0.6.1)

### Chores

- add per-file license evidence ([f212f91](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/f212f915fc75595d1f404bd65abb8a189ea1ba4e))
- enforce OpenSSF Gold quality gates ([a89c2b2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/a89c2b2d1ad3ffc0286d14506986525559bba7d7))

### Documentation

- clarify repository discovery ([4d847a9](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/4d847a9dfdc07433cca2ee584e0d118091c4ac3c))

## 0.6.0 (2026-07-23)

Full Changelog: [v0.5.2...v0.6.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.5.2...v0.6.0)

### Features

- bundle Xquik Skills for Pi ([ab5118d](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/ab5118db657bffb27f1041e68969ae70fd2e2b16))

## 0.5.2 (2026-07-23)

Full Changelog: [v0.5.1...v0.5.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.5.1...v0.5.2)

### Documentation

- map common X data tasks ([f4fa511](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/f4fa5119c650a2ce80681af2a5a8555f1879e897))

## 0.5.1 (2026-07-22)

Full Changelog: [v0.5.0...v0.5.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.5.0...v0.5.1)

### Chores

- sync generated SDK contracts ([ff8612e](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/ff8612e3b474a71aabae2f709ae93a487d5ad69d))
- verify final public contract ([bcd7c6a](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/bcd7c6adecf0e4f1dd42025a3c9615c3abcd4223))

## 0.5.0 (2026-07-22)

Full Changelog: [v0.4.1...v0.5.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.4.1...v0.5.0)

### Features

- **api:** propagate durable write actions ([0835f87](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/0835f87e0edba954fb8750309b513c0816d501bc))
- **api:** propagate production write-action contract ([ad78ad8](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/ad78ad8e0451978401b84f08ce4642b63f40f6e8))
- **api:** propagate production write-action contract ([ec2b71f](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/ec2b71f72d487ab00c8c834d2127925872eb5641))
- **stlc:** configurable CI runner and private-production-repo support in workflow templates ([d42ba4e](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/d42ba4e6e0447d9e8874675e11295c0bf67d2ca5))
- **stlc:** configurable CI runner and private-production-repo support in workflow templates ([6b97180](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/6b97180dc5ede2286094d7dc4dd99e75a6b4235f))

## 0.4.0 (2026-07-14)

Full Changelog: [v0.3.3...v0.4.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.3.3...v0.4.0)

### Features

- expand the generated SDK to the finalized 122-operation API contract
- add guest wallet creation, Bearer-authenticated status, and top-up methods
- add keyword monitor management, balance checkout status, webhook resume, write action status, account connection challenge, follower removal, and user replies methods

### Security

- remove browser session cookie authentication from the SDK
- keep authentication headers redacted from debug logs
- remove sensitive implementation and exact internal usage details from public comments

### Bug Fixes

- accept guest wallet credentials through the documented `bearerToken` client option
- activate generated resource request tests with a local deterministic mock transport

### BREAKING CHANGES

- remove `client.apiKeys.create`, `client.apiKeys.list`, and `client.apiKeys.revoke`
- remove the session-only `client.credits.quickTopupBalance` method
- remove the stale empty `Bot` resource

## 0.3.3 (2026-05-10)

Full Changelog: [v0.3.2...v0.3.3](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.3.2...v0.3.3)

### Bug Fixes

- include bug tracker metadata in the npm package

## 0.3.2 (2026-05-05)

Full Changelog: [v0.3.1...v0.3.2](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.3.1...v0.3.2)

### Bug Fixes

- remove stale integrations resource from the TypeScript SDK package

## 0.3.1 (2026-05-05)

Full Changelog: [v0.3.0...v0.3.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.3.0...v0.3.1)

### Chores

- improve npm package discoverability metadata

## 0.3.0 (2026-04-25)

Full Changelog: [v0.2.1...v0.3.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.2.1...v0.3.0)

### Features

- **api:** add SearchTweet & UserProfile shared models
- **api:** getTrends now accepts query params
- **api:** api updates (parity with Python/Go/Ruby/PHP/C# 0.4.0)

### Bug Fixes

- escape ampersand in OpenAPI summaries for C# XML docs

### Chores

- **internal:** more robust bootstrap script
- wire production_repo for all targets
- sync repo with latest OpenAPI spec

### BREAKING CHANGES

- Removed `Integrations` resource (7 endpoints) - migrate to `Webhooks`
- Removed `Bot` resource - feature retired

## 0.2.1 (2026-04-08)

Full Changelog: [v0.2.0...v0.2.1](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.2.0...v0.2.1)

### Chores

- update SDK settings ([3f979af](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/3f979af582573782a430731b2d763170763cc523))
- update SDK settings ([4b1bec4](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/4b1bec4cf92cbd37f536614efaf6d4700933976b))

## 0.2.0 (2026-04-08)

Full Changelog: [v0.1.0...v0.2.0](https://github.com/Xquik-dev/x-twitter-scraper-typescript/compare/v0.1.0...v0.2.0)

### Features

- **api:** api update ([fae8804](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/fae880426c77da6f2a32ccacd10db702c4c9b7f2))
- **api:** api update ([2c6e492](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/2c6e49289f73254286420f9e7920e99e0cedf1c3))
- **api:** api update ([fc066b7](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/fc066b7fd9135cd4d50ec6495ede330a35442a67))
- **api:** api update ([c0e9c8f](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/c0e9c8fc051bc86850207edfce410ef96ae2ae7e))
- **api:** api update ([2412960](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/24129601f912008c3651fdbd0a34e5ae507f2eeb))
- **api:** api update ([bfb0ba8](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/bfb0ba8dbc1d7dbbf57b481ad7d767bec1ef5e58))
- **api:** api update ([f352b9b](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/f352b9b61d6685347ce8fb4603f1ee1bddedbb00))
- **api:** api update ([e37efbb](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/e37efbb9bb2c86ba898f6bbcdb97c769d3ae5272))
- **api:** api update ([659d54c](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/659d54c17641ac59f4fd5e456a1cb38618344076))

### Chores

- update SDK settings ([850ee50](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/850ee5040c1e838e56a4dad2150f281d7d8b967b))
- update SDK settings ([b9324fd](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/b9324fd6b20e25d1cc7df53abda2f076ba99718b))

## 0.1.0 (2026-03-30)

### Features

- **api:** api update ([9d928b9](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/9d928b92168e9e8711bd2b1d6922c6d22fc96616))
- **api:** api update ([1ba6110](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/1ba61100f91a5e080b41bc85cd2bdcfd3dd1d25f))
- **api:** api update ([942874e](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/942874ee1a2882fc7777c33b2ada87502cb16c5e))

### Chores

- update SDK settings ([690d665](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/690d665d19fe7afd5cc7111dc3f0ba4568d15754))
- update SDK settings ([23f8e61](https://github.com/Xquik-dev/x-twitter-scraper-typescript/commit/23f8e61a83107471bdefe08050d320182103ac94))
