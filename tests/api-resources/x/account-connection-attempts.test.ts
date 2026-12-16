import fc from 'fast-check';
import XTwitterScraper from 'x-twitter-scraper';
import { fixtureClient } from '../../fixture-client';

const client = new XTwitterScraper({
  apiKey: 'My API Key',
  bearerToken: 'My Bearer Token',
  baseURL: process.env['TEST_API_BASE_URL'] ?? 'http://127.0.0.1:4010',
});

describe('resource accountConnectionAttempts', () => {
  test('submit uses the challenge ID returned by an attempt', async () => {
    const { client: fixture, requests } = fixtureClient({
      id: 'xch_123',
      challengeId: 'xch_123',
      object: 'x_account_connection_challenge',
      status: 'requires_email_code',
      message: 'Enter the code',
      username: 'example',
      expiresAt: '2026-05-08T12:10:00Z',
    });
    const attempt = await fixture.x.accountConnectionAttempts.retrieve('xatt_456');
    if (attempt.status !== 'requires_email_code') throw new Error('Expected an email challenge');

    const result = await fixture.x.accountConnectionChallenges.submit(attempt.challengeId, {
      email_code: '123456',
    });

    if (result.status !== 'requires_email_code') throw new Error('Expected a new challenge');
    expect(result.challengeId).toBe('xch_123');
    expect(requests).toEqual([
      'GET https://xquik.test/api/v1/x/account-connection-attempts/xatt_456',
      'POST https://xquik.test/api/v1/x/account-connection-challenges/xch_123/submit',
    ]);
  });

  test('failed attempts preserve retry delays in milliseconds', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 86400000 }), async (delay) => {
        const { client: fixture } = fixtureClient({
          id: 'xatt_456',
          object: 'x_account_connection_attempt',
          status: 'failed',
          error: 'service_unavailable',
          retryable: true,
          retryAfterMs: delay,
        });

        const attempt = await fixture.x.accountConnectionAttempts.retrieve('xatt_456');

        expect(attempt.status === 'failed' && attempt.retryAfterMs).toBe(delay);
      }),
    );
  });

  test.skip('retrieve', async () => {
    const responsePromise = client.x.accountConnectionAttempts.retrieve(
      'xatt_0123456789abcdef0123456789abcdef',
    );
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });
});
