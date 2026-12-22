// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { inspect } from 'node:util';

import XTwitterScraper, { type ClientOptions } from 'x-twitter-scraper';

const SECRET = /synthetic-secret-[a-z-]+/g;

const record = (respond: () => Response | Promise<Response>, options: ClientOptions = {}) => {
  const lines: Array<string> = [];
  const write = (...args: Array<unknown>) => {
    lines.push(args.map((arg) => (typeof arg === 'string' ? arg : inspect(arg, { depth: null }))).join(' '));
  };
  const client = new XTwitterScraper({
    apiKey: 'synthetic-secret-api-key',
    bearerToken: 'synthetic-secret-bearer',
    baseURL: 'https://xquik.test/api/v1',
    maxRetries: 0,
    logLevel: 'debug',
    logger: { debug: write, info: write, warn: write, error: write },
    fetch: async () => await respond(),
    ...options,
  });
  const text = () => lines.join('\n');
  return { client, text, secrets: () => text().match(SECRET) ?? [] };
};

const redirectedTo = (url: string): Response =>
  Object.defineProperties(Response.json({}), { url: { value: url }, redirected: { value: true } });

describe('log contents', () => {
  test('omit the credentials a request sends', async () => {
    const { client, text, secrets } = record(() => Response.json({}), {
      defaultHeaders: { 'X-Gateway-Token': 'synthetic-secret-gateway' },
      defaultQuery: { key: 'synthetic-secret-default-query' },
    });

    await client.x.accounts.create(
      {
        email: 'synthetic-secret-email',
        password: 'synthetic-secret-password',
        totp_secret: 'synthetic-secret-totp',
        username: 'example',
      },
      {
        headers: { Cookie: 'synthetic-secret-cookie', 'Proxy-Authorization': 'synthetic-secret-proxy' },
        idempotencyKey: 'synthetic-secret-idempotency-option',
        query: { token: 'synthetic-secret-query' },
      },
    );
    await client.guestWallets.create({
      amount_minor: 1000,
      currency: 'usd',
      'Idempotency-Key': 'synthetic-secret-idempotency-header',
    });

    expect(secrets()).toEqual([]);
    expect(text()).toContain('https://xquik.test/api/v1/x/accounts?key=***&token=***');
    expect(text()).toContain("'content-type': 'application/json'");
    expect(text()).toContain("'idempotency-key': '***'");
  });

  test('omit the credentials a response returns', async () => {
    const wallet = {
      api_key: 'synthetic-secret-issued-key',
      checkout_url: 'https://pay.test/synthetic-secret-checkout',
    };
    const { client, text, secrets } = record(() =>
      Response.json(wallet, {
        headers: {
          location: 'https://xquik.test/#synthetic-secret-location',
          'set-cookie': 'session=synthetic-secret-set-cookie',
          'x-request-id': 'req_example',
          'x-session-token': 'synthetic-secret-session',
        },
      }),
    );

    expect(await client.guestWallets.retrieveStatus()).toEqual(wallet);
    expect(secrets()).toEqual([]);
    expect(text()).toContain("'x-request-id': 'req_example'");
    expect(text()).toContain("'x-session-token': '***'");
  });

  test('omit the target of a redirect', async () => {
    const { client, text, secrets } = record(() =>
      redirectedTo('https://pay.test/synthetic-secret-path?signature=synthetic-secret-signature'),
    );

    await client.get('/credits/topup/redirect');

    expect(secrets()).toEqual([]);
    expect(text()).toContain('https://pay.test/***?signature=***');
  });

  test('omit query values at the info level', async () => {
    const { client, text, secrets } = record(() => Response.json({}), { logLevel: 'info' });

    await client.get('/account', { query: { token: 'synthetic-secret-query' } });

    expect(secrets()).toEqual([]);
    expect(text()).toContain('https://xquik.test/api/v1/account?token=*** succeeded with status 200');
  });

  test('omit the body of a failed response', async () => {
    const { client, text, secrets } = record(
      () =>
        new Response('synthetic-secret-error-body', {
          status: 500,
          headers: { 'retry-after-ms': '1', 'set-cookie': 'synthetic-secret-set-cookie' },
        }),
      { maxRetries: 1 },
    );

    await expect(client.get('/account')).rejects.toThrow('500 synthetic-secret-error-body');

    expect(secrets()).toEqual([]);
    expect(text()).toContain('retrying, 1 attempts remaining');
    expect(text()).toContain('status: 500');
    expect(text()).toContain('retryOf: ');
  });

  test('name a connection error without its message', async () => {
    const cause = Object.assign(new Error('synthetic-secret-cause'), { code: 'ECONNREFUSED' });
    const { client, text, secrets } = record(() =>
      Promise.reject(new TypeError('https://user:synthetic-secret-userinfo@xquik.test', { cause })),
    );

    await expect(client.get('/account')).rejects.toThrow(XTwitterScraper.APIConnectionError);

    expect(secrets()).toEqual([]);
    expect(text()).toContain("error: { name: 'TypeError', code: 'ECONNREFUSED' }");
  });

  test('omit the headers and messages of a stream', async () => {
    const { client, text, secrets } = record(
      () =>
        new Response('data: {"secret":"synthetic-secret-event"\n\n', {
          headers: { 'content-type': 'text/event-stream', 'set-cookie': 'synthetic-secret-set-cookie' },
        }),
    );

    const stream = await client.get<AsyncIterable<unknown, unknown, undefined>>('/events/stream', {
      stream: true,
    });
    await expect(stream[Symbol.asyncIterator]().next()).rejects.toThrow(SyntaxError);

    expect(secrets()).toEqual([]);
    expect(text()).toContain('Could not parse a stream message of 34 characters as JSON');
  });
});
