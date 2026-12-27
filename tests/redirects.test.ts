// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { createServer, type Server } from 'node:http';

import XTwitterScraper, { type ClientOptions } from 'x-twitter-scraper';

const ORIGIN_HEADERS = {
  authorization: 'Bearer test-token',
  cookie: 'session=test',
  'idempotency-key': 'test-idempotency-key',
  'proxy-authorization': 'Basic dGVzdA==',
  'x-api-key': 'test-key',
};

type Hop = { method: string | undefined; path: string | undefined; body: string; headers: object };

const servers: Array<Server> = [];

/** Starts an origin that redirects each path in `redirects` and answers any other path with JSON. */
const startOrigin = async (
  hops: Array<Hop>,
  redirects: Record<string, [number, string]>,
): Promise<string> => {
  const server = createServer((request, response) => {
    let body = '';
    request.on('data', (chunk: Buffer) => {
      body += chunk.toString();
    });
    request.on('end', () => {
      hops.push({ method: request.method, path: request.url, body, headers: request.headers });
      const redirect = redirects[request.url ?? ''];
      if (redirect === undefined) {
        response.writeHead(200, { 'content-type': 'application/json' }).end('{"ok":true}');
      } else {
        response.writeHead(redirect[0], { location: redirect[1] }).end('moved');
      }
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('The server has no port');
  return `http://127.0.0.1:${String(address.port)}`;
};

const clientFor = (baseURL: string, options: ClientOptions = {}): XTwitterScraper =>
  new XTwitterScraper({
    apiKey: 'test-key',
    bearerToken: 'test-token',
    baseURL,
    maxRetries: 0,
    defaultHeaders: {
      Cookie: ORIGIN_HEADERS.cookie,
      'Idempotency-Key': ORIGIN_HEADERS['idempotency-key'],
      'Proxy-Authorization': ORIGIN_HEADERS['proxy-authorization'],
    },
    ...options,
  });

const expectOriginHeaders = (hop: Hop | undefined, present: boolean) => {
  expect(hop?.headers).toHaveProperty('x-xquik-sdk', 'js');
  for (const [name, value] of Object.entries(ORIGIN_HEADERS)) {
    if (present) expect(hop?.headers).toHaveProperty([name], value);
    else expect(hop?.headers).not.toHaveProperty([name]);
  }
};

afterEach(() => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections();
    server.close();
  }
});

test('sends no first request to a different port', async () => {
  const hops: Array<Hop> = [];
  const origin = await startOrigin(hops, {});
  const target = await startOrigin(hops, {});
  const client = clientFor(origin);

  await expect(client.get(`${target}/start`)).rejects.toThrow(XTwitterScraper.XTwitterScraperError);
  await expect(client.get(`//${new URL(target).host}/start`)).rejects.toThrow(
    XTwitterScraper.XTwitterScraperError,
  );
  expect(hops).toEqual([]);

  await client.get(`${origin}/start`);
  expect(hops).toHaveLength(1);
  expectOriginHeaders(hops[0], true);
});

describe('redirects', () => {
  test.each([301, 302, 303, 307, 308])(
    'keep origin headers on the original origin after %i',
    async (status) => {
      const hops: Array<Hop> = [];
      const target = await startOrigin(hops, { '/content': [307, '/end'] });
      const origin = await startOrigin(hops, {
        '/start': [status, '/next'],
        '/next': [status, `${target}/content`],
      });

      const { data, response } = await clientFor(origin).get('/start').withResponse();

      expect(data).toEqual({ ok: true });
      expect(response.url).toBe(`${target}/end`);
      expect(response.redirected).toBe(true);
      expect(hops.map((hop) => hop.path)).toEqual(['/start', '/next', '/content', '/end']);
      expectOriginHeaders(hops[0], true);
      expectOriginHeaders(hops[1], true);
      expectOriginHeaders(hops[2], false);
      expectOriginHeaders(hops[3], false);
    },
  );

  test('do not restore origin headers on the way back', async () => {
    const hops: Array<Hop> = [];
    const targetRedirects: Record<string, [number, string]> = {};
    const target = await startOrigin(hops, targetRedirects);
    const origin = await startOrigin(hops, { '/start': [302, `${target}/away`] });
    targetRedirects['/away'] = [302, `${origin}/back`];

    await clientFor(origin).get('/start');

    expect(hops.map((hop) => hop.path)).toEqual(['/start', '/away', '/back']);
    expectOriginHeaders(hops[0], true);
    expectOriginHeaders(hops[1], false);
    expectOriginHeaders(hops[2], false);
  });

  test.each([
    { status: 301, method: 'GET', body: '' },
    { status: 302, method: 'GET', body: '' },
    { status: 303, method: 'GET', body: '' },
    { status: 307, method: 'POST', body: '{"text":"hello"}' },
    { status: 308, method: 'POST', body: '{"text":"hello"}' },
  ])('send $method after a POST gets $status', async ({ status, method, body }) => {
    const hops: Array<Hop> = [];
    const origin = await startOrigin(hops, { '/start': [status, '/end'] });

    await clientFor(origin).post('/start', { body: { text: 'hello' } });

    expect(hops[1]).toMatchObject({ method, path: '/end', body });
    if (body === '') expect(hops[1]?.headers).not.toHaveProperty('content-type');
    else expect(hops[1]?.headers).toHaveProperty('content-type', 'application/json');
  });

  test.each([307, 308])('refuse to resend a body to another origin after %i', async (status) => {
    const hops: Array<Hop> = [];
    const target = await startOrigin(hops, {});
    const origin = await startOrigin(hops, { '/start': [status, `${target}/end`] });

    await expect(clientFor(origin).post('/start', { body: { text: 'hello' } })).rejects.toThrow(
      XTwitterScraper.APIConnectionError,
    );

    expect(hops.map((hop) => hop.path)).toEqual(['/start']);
  });

  test('keep the method and body of a PUT after 302', async () => {
    const hops: Array<Hop> = [];
    const origin = await startOrigin(hops, { '/start': [302, '/end'] });

    await clientFor(origin).put('/start', { body: { text: 'hello' } });

    expect(hops[1]).toMatchObject({ method: 'PUT', body: '{"text":"hello"}' });
  });

  test.each(['manual', 'error'] as const)('leave the %s redirect option to fetch', async (redirect) => {
    const hops: Array<Hop> = [];
    const origin = await startOrigin(hops, { '/start': [302, '/end'] });

    await expect(clientFor(origin, { fetchOptions: { redirect } }).get('/start')).rejects.toThrow(
      XTwitterScraper.APIError,
    );

    expect(hops.map((hop) => hop.path)).toEqual(['/start']);
  });

  test('return a redirect status without a location as an error', async () => {
    const client = clientFor('https://xquik.test', {
      fetch: () => Promise.resolve(new Response(null, { status: 302 })),
    });

    await expect(client.get('/start')).rejects.toMatchObject({ status: 302 });
  });

  test('refuse a redirect that leaves HTTP', async () => {
    const urls: Array<string> = [];
    const client = clientFor('https://xquik.test', {
      fetch: (input) => {
        urls.push(input instanceof Request ? input.url : String(input));
        return Promise.resolve(new Response(null, { status: 302, headers: { location: 'file:///example' } }));
      },
    });

    await expect(client.get('/start')).rejects.toThrow(XTwitterScraper.APIConnectionError);

    expect(urls).toEqual(['https://xquik.test/start']);
  });

  test('stop after 20 redirects', async () => {
    let calls = 0;
    const client = clientFor('https://xquik.test', {
      fetch: () => {
        calls += 1;
        return Promise.resolve(new Response(null, { status: 302, headers: { location: '/start' } }));
      },
    });

    await expect(client.get('/start')).rejects.toThrow(XTwitterScraper.APIConnectionError);

    expect(calls).toBe(21);
  });

  test('refuse to resend a streamed body', async () => {
    const hops: Array<Hop> = [];
    const origin = await startOrigin(hops, { '/start': [307, '/end'] });
    const body = new Blob(['hello']).stream();

    await expect(clientFor(origin).post('/start', { body })).rejects.toThrow(
      XTwitterScraper.APIConnectionError,
    );

    expect(hops.map((hop) => hop.path)).toEqual(['/start']);
  });
});
