# Xquik REST API endpoints for tweet composition

### Compose tweet

```
POST /compose
```

Compose, refine, score, generate, reply, quote, humanize, and write thread or hook tweets with Xquik style signals (`client.compose.create`).

The request body takes these fields.

| Field               | Type    | Required | Description                                                                                      |
| ------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------ |
| `step`              | string  | Yes      | `compose`, `refine`, `score`, `generate`, `reply`, `quote`, `humanize`, `thread`, or `hooks`     |
| `topic`             | string  | No       | Tweet topic for `compose`, `generate`, `refine`, `thread`, or `hooks`                            |
| `goal`              | string  | No       | `engagement`, `followers`, `authority`, or `conversation` for `compose`, `generate`, or `refine` |
| `styleUsername`     | string  | No       | Cached style username for voice matching on every step except `refine` and `score`               |
| `tone`              | string  | No       | Desired tone for `refine`, `reply`, `quote`, `humanize`, `thread`, or `hooks`                    |
| `additionalContext` | string  | No       | Extra context or URLs for `refine`, `reply`, `quote`, `humanize`, `thread`, or `hooks`           |
| `callToAction`      | string  | No       | Desired CTA for `refine`                                                                         |
| `mediaType`         | string  | No       | `photo`, `video`, or `none` for `refine`                                                         |
| `draft`             | string  | No       | Tweet text to evaluate on `score` or rewrite on `humanize`                                       |
| `generate`          | boolean | No       | Set to `true` on `compose` or `refine` to generate verified drafts                               |
| `candidateCount`    | number  | No       | Maximum drafts to return for `compose`, `generate`, or `refine`                                  |
| `count`             | number  | No       | Post count for `thread` or opening count for `hooks`, default `3`                                |
| `targetText`        | string  | No       | Post text to reply to or quote on `reply` or `quote`. Omit `tweetId`.                            |
| `tweetId`           | string  | No       | Post ID from your gallery or monitor events on `reply` or `quote`. Omit `targetText`.            |
| `hasLink`           | boolean | No       | Deprecated and ignored on `score`                                                                |
| `hasMedia`          | boolean | No       | Deprecated and ignored on `score`                                                                |

With `step=compose` and `generate` omitted or `false`, the response returns `contentRules`, `scorerWeights`, `followUpQuestions`, `engagementMultipliers`, `topPenalties`, `intentUrl`, and `nextStep`.

With `step=refine` and `generate` omitted or `false`, the response returns `compositionGuidance`, `examplePatterns`, `intentUrl`, and `nextStep`.

With `step=score`, the response returns `totalChecks`, `passedCount`, `topSuggestion`, `checklist[]` with `factor`, `passed`, `suggestion`, and `nextStep`.

With `step=generate`, or with `generate: true` on `compose` or `refine`, the response returns `generated`, `drafts[]` with `text`, `humanScore`, `detectorScores`, and `voiceGate`, `creditsCharged`, `nextStep`, and optional `fallbackReason`.

With `step=reply`, `step=quote`, `step=humanize`, `step=thread`, or `step=hooks`, the response returns `step`, `generated`, `drafts[]`, `creditsCharged`, optional `before` for `humanize`, and optional `fallbackReason`. Those steps do not return `nextStep`, so narrow `ComposeCreateResponse` before reading `nextStep`.

Generation and writing steps cost 1 credit if any draft passes and 0 credits when `drafts` is empty. Guidance-only `compose`, `refine`, and `score` calls cost 0 credits.

---
