// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import XTwitterScraper from 'x-twitter-scraper';
import { fixtureClient } from '../fixture-client';

const client = new XTwitterScraper({
  apiKey: 'My API Key',
  bearerToken: 'My Bearer Token',
  baseURL: process.env['TEST_API_BASE_URL'] ?? 'http://127.0.0.1:4010',
});

describe('resource drafts', () => {
  test('create: only required params', async () => {
    const responsePromise = client.drafts.create({ text: 'AI is the future of productivity' });
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  test('create: required and optional params', async () => {
    await client.drafts.create({
      text: 'AI is the future of productivity',
      goal: 'engagement',
      topic: 'AI trends',
    });
  });

  test('retrieve', async () => {
    const responsePromise = client.drafts.retrieve('id');
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  test('listed drafts include the time of the last edit', async () => {
    const draft = {
      id: '42',
      text: 'Updated text',
      createdAt: '2025-01-15T12:00:00Z',
      updatedAt: '2025-01-16T09:30:00Z',
    };
    const { client: fixture } = fixtureClient({ drafts: [draft], hasMore: false });

    const page = await fixture.drafts.list();

    expectTypeOf(page.drafts).toEqualTypeOf<Array<XTwitterScraper.DraftDetail>>();
    expect(page.drafts[0]?.updatedAt).toBe('2025-01-16T09:30:00Z');
  });

  test('list', async () => {
    const responsePromise = client.drafts.list();
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    const response = await responsePromise;
    expect(response).not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    expect(dataAndResponse.data).toBe(response);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  test('list: request options and params are passed correctly', async () => {
    await expect(
      client.drafts.list({ afterCursor: 'afterCursor', limit: 1 }, { path: '/_stainless_unknown_path' }),
    ).rejects.toThrow(XTwitterScraper.NotFoundError);
  });

  test('delete', async () => {
    const responsePromise = client.drafts.delete('id');
    const rawResponse = await responsePromise.asResponse();
    expect(rawResponse).toBeInstanceOf(Response);
    await expect(responsePromise).resolves.not.toBeInstanceOf(Response);
    const dataAndResponse = await responsePromise.withResponse();
    await expect(responsePromise).resolves.toBe(dataAndResponse.data);
    expect(dataAndResponse.response).toBe(rawResponse);
  });

  test('create: returns the fields the route did not read', async () => {
    const example: XTwitterScraper.DraftCreateResponse = {
      id: '42',
      text: 'AI is the future of productivity',
      topic: 'AI trends',
      goal: 'engagement',
      createdAt: '2025-01-15T12:00:00Z',
      updatedAt: '2025-01-16T09:30:00Z',
      ignoredFields: ['mood'],
    };
    const { client: fixture, requests } = fixtureClient(example);

    const response: XTwitterScraper.DraftCreateResponse = await fixture.drafts.create({
      text: 'AI is the future of productivity',
    });

    expect(requests).toEqual(['POST https://xquik.test/api/v1/drafts']);
    expect(response).toEqual(example);
  });
});
