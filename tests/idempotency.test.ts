// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import XTwitterScraper from 'x-twitter-scraper';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const headerFrom = (init: RequestInit | undefined, name: string): string | null => {
  const headers = init?.headers;
  if (headers instanceof Headers) return headers.get(name);
  return null;
};

describe('automatic Idempotency-Key', () => {
  test('generates distinct lowercase UUID v4 keys for non-GET writes and omits on GET', async () => {
    const keys: Array<string | null> = [];
    const client = new XTwitterScraper({
      apiKey: 'xq_test',
      baseURL: 'https://api.example.test/v1',
      fetch: (_input, init) => {
        keys.push(headerFrom(init, 'idempotency-key'));
        return Promise.resolve(Response.json({ id: 'ok' }));
      },
    });

    await client.get('/x/users/NASA');
    await client.post('/draws', { body: { tweetUrl: 'https://x.com/a/status/1' } });
    await client.patch('/monitors/42', { body: { isActive: false } });
    await client.put('/styles/1', { body: { name: 'v1' } });
    await client.delete('/monitors/42');

    expect(keys[0]).toBeNull();
    for (const key of keys.slice(1)) {
      expect(key).toMatch(UUID_V4);
    }
    expect(new Set(keys.slice(1)).size).toBe(4);
  });

  test('reuses one UUID v4 Idempotency-Key across retries so a write commits once', async () => {
    const seenKeys: string[] = [];
    const committed = new Map<string, { id: string }>();
    let attempt = 0;

    const client = new XTwitterScraper({
      apiKey: 'xq_test',
      baseURL: 'https://api.example.test/v1',
      maxRetries: 2,
      fetch: (_input, init) => {
        attempt += 1;
        const key = headerFrom(init, 'idempotency-key') ?? '';
        seenKeys.push(key);
        if (attempt === 1) {
          return Promise.reject(new TypeError('connection reset'));
        }
        if (attempt === 2) {
          committed.set(key, { id: `draw_${String(committed.size + 1)}` });
          const retryInit = { status: 503, headers: { 'retry-after-ms': '1' } };
          return Promise.resolve(Response.json({ error: 'service_unavailable' }, retryInit));
        }
        const existing = committed.get(key) ?? { id: `draw_${String(committed.size + 1)}` };
        committed.set(key, existing);
        return Promise.resolve(Response.json(existing, { status: 200 }));
      },
    });

    const body = { tweetUrl: 'https://x.com/a/status/1' };
    const result = await client.post<{ id: string }>('/draws', { body });

    expect(result).toEqual({ id: 'draw_1' });
    expect(seenKeys).toHaveLength(3);
    expect(new Set(seenKeys).size).toBe(1);
    expect(seenKeys[0]).toMatch(UUID_V4);
    expect(committed.size).toBe(1);
  });

  test('preserves caller-supplied Idempotency-Key from headers or request options', async () => {
    const seenKeys: Array<string | null> = [];
    const client = new XTwitterScraper({
      apiKey: 'xq_test',
      baseURL: 'https://api.example.test/v1',
      fetch: (_input, init) => {
        seenKeys.push(headerFrom(init, 'idempotency-key'));
        return Promise.resolve(Response.json({ id: 'ok' }));
      },
    });

    const body = { tweetUrl: 'https://x.com/a/status/1' };
    await client.post('/draws', { body, headers: { 'Idempotency-Key': 'caller-header-key' } });
    await client.post('/draws', { body, idempotencyKey: 'caller-option-key' });

    expect(seenKeys).toEqual(['caller-header-key', 'caller-option-key']);
  });

  test('stops immediately on 409 idempotency_conflict with x-should-retry: false', async () => {
    let attempts = 0;
    const client = new XTwitterScraper({
      apiKey: 'xq_test',
      baseURL: 'https://api.example.test/v1',
      maxRetries: 2,
      fetch: () => {
        attempts += 1;
        const conflictInit = { status: 409, headers: { 'x-should-retry': 'false' } };
        return Promise.resolve(Response.json({ error: 'idempotency_conflict' }, conflictInit));
      },
    });

    await expect(client.post('/draws', { body: {} })).rejects.toThrow(XTwitterScraper.ConflictError);
    expect(attempts).toBe(1);
  });
});
