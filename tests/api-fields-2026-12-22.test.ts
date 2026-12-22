// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import type XTwitterScraper from 'x-twitter-scraper';
import { fixtureClient } from './fixture-client';

type Params = XTwitterScraper.ComposeCreateParams;
type Result = XTwitterScraper.ComposeCreateResponse;
type Step = Params['step'];
type ParamsFor<S extends Step> = Extract<Params, { step: S }>;

const detectorScores = { deberta: 71.5, modernbert: 68, roberta: 80.25 };
const draft: XTwitterScraper.ComposeCreateResponse.ComposeVerifiedDraft = {
  text: 'The planner guessed 12 rows and got 4 million.',
  humanScore: 73.25,
  detectorScores,
  voiceGate: { passed: true, score: 92 },
};

describe('API fields added on 2026-12-22', () => {
  test('webhooks.replay sends the window, status and event types', async () => {
    const { client, requests, sent } = fixtureClient({ queued: 3 });

    const response = await client.webhooks.replay('42', {
      from: '2026-12-10T09:00:00Z',
      to: '2026-12-10T10:00:00Z',
      status: 'exhausted',
      eventTypes: ['tweet.new', 'post.reply.new'],
    });

    expect(requests).toEqual(['POST https://xquik.test/api/v1/webhooks/42/replay']);
    expect(await sent[0]?.json()).toEqual({
      from: '2026-12-10T09:00:00Z',
      to: '2026-12-10T10:00:00Z',
      status: 'exhausted',
      eventTypes: ['tweet.new', 'post.reply.new'],
    });
    expect(response.queued).toBe(3);
    expectTypeOf(response).toEqualTypeOf<XTwitterScraper.WebhookReplayResponse>();
    expectTypeOf<XTwitterScraper.WebhookReplayParams['status']>().toEqualTypeOf<
      'exhausted' | 'delivered' | 'all'
    >();
    expectTypeOf<XTwitterScraper.WebhookReplayParams['eventTypes']>().toEqualTypeOf<
      XTwitterScraper.WebhookCreateParams['eventTypes'] | undefined
    >();
  });

  test('a batch tweets read returns the posts that failed and the posts the credits did not cover', async () => {
    const { client } = fixtureClient({
      tweets: [],
      has_next_page: false,
      next_cursor: '',
      failed_ids: ['1234567891'],
      unprocessed_ids: ['1234567892'],
    });

    const page = await client.x.tweets.list({ ids: '1234567891,1234567892' });

    expect([page.failed_ids, page.unprocessed_ids]).toEqual([['1234567891'], ['1234567892']]);
    type Page = XTwitterScraper.X.TweetListResponse;
    expectTypeOf<Page['failed_ids']>().toEqualTypeOf<Array<string> | undefined>();
    expectTypeOf<Page['unprocessed_ids']>().toEqualTypeOf<Array<string> | undefined>();
  });

  test('a previewed community member carries a username', async () => {
    const { client } = fixtureClient({
      community: { id: '1', membersFacepile: [{ id: '11348282', username: 'NASA' }] },
    });

    const { community } = await client.x.communities.retrieveInfo('1');

    expect(community.membersFacepile?.[0]?.username).toBe('NASA');
    type Member = NonNullable<XTwitterScraper.Community['membersFacepile']>[number];
    expectTypeOf<Member['username']>().toEqualTypeOf<string | undefined>();
  });
});

describe('compose steps added on 2026-12-22', () => {
  const bodies: Array<Params> = [
    { step: 'generate', topic: 'Query plans', candidateCount: 2 },
    { step: 'compose', topic: 'Query plans', generate: true, candidateCount: 8 },
    {
      step: 'refine',
      topic: 'Query plans',
      goal: 'authority',
      tone: 'plain',
      generate: true,
      candidateCount: 1,
    },
    { step: 'reply', targetText: 'How do you find a slow query?', additionalContext: 'Compare row counts.' },
    { step: 'quote', tweetId: '1900000000000000000', styleUsername: 'example_user', tone: 'plain' },
    { step: 'humanize', draft: 'The query spent most of its time on a sort.', tone: 'plain' },
    { step: 'thread', topic: 'Query plans', count: 2 },
    { step: 'hooks', topic: 'Slow queries', count: 5 },
  ];

  test.each(bodies)('create sends the $step body unchanged', async (body) => {
    const { client, sent } = fixtureClient({ generated: false, creditsCharged: 0, drafts: [], nextStep: '' });

    await client.compose.create(body);

    expect(await sent[0]?.json()).toEqual(body);
  });

  test('each step takes only its own fields', () => {
    expectTypeOf<Step>().toEqualTypeOf<
      'compose' | 'generate' | 'refine' | 'score' | 'reply' | 'quote' | 'humanize' | 'thread' | 'hooks'
    >();
    expectTypeOf<ParamsFor<'thread'>['count']>().toEqualTypeOf<number | undefined>();
    expectTypeOf<ParamsFor<'hooks'>['count']>().toEqualTypeOf<number | undefined>();
    expectTypeOf<ParamsFor<'humanize'>['draft']>().toEqualTypeOf<string>();
    expectTypeOf<{ step: 'reply' }>().not.toExtend<Params>();
    expectTypeOf<{ step: 'humanize'; topic: string }>().not.toExtend<Params>();
    expectTypeOf<{ step: 'thread' }>().not.toExtend<Params>();
  });

  test('a writing step returns its drafts, scores and credit cost', async () => {
    const example: XTwitterScraper.ComposeCreateResponse.ComposeWritingResult = {
      step: 'humanize',
      generated: true,
      creditsCharged: 1,
      before: { humanScore: 31, detectorScores },
      drafts: [draft],
    };
    const { client } = fixtureClient(example);

    const response: Result = await client.compose.create({ step: 'humanize', draft: 'A stiff draft.' });

    if (!('step' in response)) throw new Error('Expected a writing result');
    expect(response).toEqual(example);
    expect(response.before?.humanScore).toBe(31);
    expect(response.drafts[0]?.voiceGate.passed).toBe(true);
    expectTypeOf(response.step).toEqualTypeOf<'reply' | 'quote' | 'humanize' | 'thread' | 'hooks'>();
    expectTypeOf(response.fallbackReason).toEqualTypeOf<
      | 'unconfigured'
      | 'inference_unavailable'
      | 'detector_unavailable'
      | 'voice_gate_unavailable'
      | 'all_candidates_rejected'
      | undefined
    >();
  });

  test('a generation with no passing draft returns its reason and no charge', async () => {
    const example: XTwitterScraper.ComposeCreateResponse.ComposeGenerationResult = {
      generated: false,
      creditsCharged: 0,
      drafts: [],
      nextStep: 'Add facts to the topic, then try again.',
      fallbackReason: 'all_candidates_rejected',
    };
    const { client } = fixtureClient(example);

    const response: Result = await client.compose.create({ step: 'generate', topic: 'Query plans' });

    if (!('drafts' in response) || 'step' in response) throw new Error('Expected a generation result');
    expect(response).toEqual(example);
    expect([response.generated, response.creditsCharged, response.fallbackReason]).toEqual([
      false,
      0,
      'all_candidates_rejected',
    ]);
  });

  test('a check on a field of one result still selects only that result', () => {
    type With<Key extends string> = Extract<Result, Record<Key, unknown>>;

    expectTypeOf<
      With<'checklist'>
    >().toEqualTypeOf<XTwitterScraper.ComposeCreateResponse.ComposeScoreResult>();
    expectTypeOf<
      With<'contentRules'>
    >().toEqualTypeOf<XTwitterScraper.ComposeCreateResponse.ComposePrepareResult>();
    expectTypeOf<
      With<'compositionGuidance'>
    >().toEqualTypeOf<XTwitterScraper.ComposeCreateResponse.ComposeRefineResult>();
  });
});
