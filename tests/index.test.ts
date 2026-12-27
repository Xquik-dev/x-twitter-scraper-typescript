// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { APIPromise } from 'x-twitter-scraper/core/api-promise';

import util from 'node:util';
import XTwitterScraper from 'x-twitter-scraper';
import { APIUserAbortError } from 'x-twitter-scraper';
import { asyncValues } from './async-values';

const headersOf = (init: RequestInit | undefined): Headers => {
  const headers = init?.headers;
  if (headers instanceof Headers) return headers;
  throw new Error('Expected the request to carry a Headers object');
};
const defaultFetch = fetch;

describe('first request origin', () => {
  class Client extends XTwitterScraper {
    override authHeaders = vi.fn(super.authHeaders.bind(this));
  }

  const clientFor = (baseURL = 'https://api.example.test/v1') => {
    const fetch = vi.fn<typeof globalThis.fetch>(() => Promise.resolve(Response.json({})));
    const client = new Client({ apiKey: 'test-key', bearerToken: 'test-token', baseURL, fetch });
    return { client, fetch };
  };
  const originError = new XTwitterScraper.XTwitterScraperError(
    'Request URL must match the configured baseURL origin.',
  );

  const expectOriginError = async (request: Promise<unknown>) => {
    const error = await request.catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(XTwitterScraper.XTwitterScraperError);
    expect(error).toHaveProperty('message', originError.message);
    expect(error).not.toHaveProperty('input');
    expect(error).not.toHaveProperty('base');
    expect(error).not.toHaveProperty('cause');
  };

  test.each([
    'https://other.example.test/path?key=private#fragment',
    'https://api.example.test.other.example.test/path',
    'https://api.example.test@other.example.test/path',
    'https://user:secretpass@api.example.test/path',
    'https://user@api.example.test/path',
    'https://:secretpass@api.example.test/path',
    'https://@api.example.test/path',
    '//user:secretpass@api.example.test/path',
    '//:@api.example.test/path',
    ' \t/\n/@api.example.test/path',
    'https:\\\\@api.example.test\\path',
    'https://user:secretpass@[invalid/path?key=private',
    '//api.example.test:invalid/path?key=private',
    'http://api.example.test/path',
    'ftp://api.example.test/path',
    'ws://api.example.test/path',
    'wss://api.example.test/path',
    'file:///path',
    'https://api.example.test:8443/path',
    '//other.example.test/path',
    '//api.example.test:8443/path',
    String.raw`\\other.example.test\path`,
    ' \t//other.example.test/path',
    ' /\n/other.example.test/path',
    ' https://other.example.test/path',
    'blob:https://api.example.test/path',
  ])('rejects %s before building auth headers', async (path) => {
    const { client, fetch } = clientFor();

    await expectOriginError(client.get(path));
    await expect(client.buildRequest({ method: 'post', path })).rejects.toThrow(originError);
    expect(() => client.buildURL(path, null)).toThrow(originError);
    await expectOriginError(client.fetchWithTimeout(path, undefined, 1000, new AbortController()));
    expect(client.authHeaders).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  test.each([
    'https://user:secretpass@api.example.test/v1',
    'https://@api.example.test/v1',
    'https://:@api.example.test/v1',
    'https://[invalid/v1?key=private',
    'ftp://api.example.test/v1',
    'ws://api.example.test/v1',
    'wss://api.example.test/v1',
    'file:///v1',
  ])('rejects %s before building auth headers', async (baseURL) => {
    const { client, fetch } = clientFor(baseURL);

    await expectOriginError(client.get('/foo'));
    await expectOriginError(client.get('https://api.example.test/foo'));
    await expectOriginError(client.fetchWithTimeout('/foo', undefined, 1000, new AbortController()));
    expect(client.authHeaders).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  test.each([
    'https://other.example.test/v2',
    'https://user:secretpass@xquik.com/v2',
    'https://@xquik.com/v2',
    'https://[invalid/v2?key=private',
    'ftp://xquik.com/v2',
    'ws://xquik.com/v2',
    'wss://xquik.com/v2',
    'file:///v2',
  ])('defaultBaseURL %s', async (defaultBaseURL) => {
    const { client, fetch } = clientFor('https://xquik.com/api/v1');

    await expectOriginError(client.x.getArticle('123', {}, { defaultBaseURL }));
    expect(() => client.buildURL('/foo', null, defaultBaseURL)).toThrow(originError);
    expect(() => client.buildURL('https://xquik.com/foo', null, defaultBaseURL)).toThrow(originError);
    expect(client.authHeaders).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('fetchWithTimeout', async () => {
    const { client, fetch } = clientFor();
    const url = 'https://other.example.test/path';
    const userinfo = 'https://user:secretpass@api.example.test/path';
    const init = { headers: { Authorization: 'Bearer test-token' } };

    for (const input of [
      url,
      new URL(url),
      new Request(url, init),
      '//other.example.test/path',
      new URL(userinfo),
    ]) {
      await expectOriginError(client.fetchWithTimeout(input, init, 1000, new AbortController()));
    }
    expect(client.authHeaders).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  test.each([
    ['/foo', 'https://api.example.test/v1/foo?limit=1'],
    ['https://API.EXAMPLE.TEST:443/foo', 'https://api.example.test/foo?limit=1'],
    ['//api.example.test/foo', 'https://api.example.test/foo?limit=1'],
    ['/users/@handle?q=a@b.com', 'https://api.example.test/v1/users/@handle?q=a%40b.com&limit=1'],
  ])('allows the configured origin for %s', async (path, expected) => {
    const { client, fetch } = clientFor();

    await client.get(path, { query: { limit: 1 } });

    expect(client.authHeaders).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe(expected);
    expect(headersOf(init).get('authorization')).toBe('Bearer test-token');
    expect(headersOf(init).get('x-api-key')).toBe('test-key');
  });
});

describe('instantiate client', () => {
  const env = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...env };
  });

  afterEach(() => {
    process.env = env;
  });

  test.each(['apiKey', 'bearerToken'])('refuse a line break in %s without quoting the value', (name) => {
    const build = (): XTwitterScraper => new XTwitterScraper({ [name]: 'synthetic\nmarker' });

    expect(build).toThrow(XTwitterScraper.XTwitterScraperError);
    expect(build).toThrow(name);
    expect(build).not.toThrow('synthetic');
  });

  test.each([
    ['apiKey', 'x-api-key', 'synthetic-key'],
    ['bearerToken', 'authorization', 'Bearer synthetic-key'],
  ])('send %s without the line breaks around it', async (name, header, sent) => {
    const client = new XTwitterScraper({ [name]: '\nsynthetic-key\n', baseURL: 'http://localhost:5000/' });

    const { req } = await client.buildRequest({ path: '/foo', method: 'get' });

    expect(req.headers.get(header)).toBe(sent);
  });

  describe('defaultHeaders', () => {
    const client = new XTwitterScraper({
      baseURL: 'http://localhost:5000/',
      defaultHeaders: { 'X-My-Default-Header': '2' },
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
    });

    test('they are used in the request', async () => {
      const { req } = await client.buildRequest({ path: '/foo', method: 'post' });
      expect(req.headers.get('x-my-default-header')).toEqual('2');
    });

    test('can ignore `undefined` and leave the default', async () => {
      const { req } = await client.buildRequest({
        path: '/foo',
        method: 'post',
        headers: { 'X-My-Default-Header': undefined },
      });
      expect(req.headers.get('x-my-default-header')).toEqual('2');
    });

    test('can be removed with `null`', async () => {
      const { req } = await client.buildRequest({
        path: '/foo',
        method: 'post',
        headers: { 'X-My-Default-Header': null },
      });
      expect(req.headers.has('x-my-default-header')).toBe(false);
    });

    test.each([
      ['a Headers object', new Headers({ 'X-My-Default-Header': '2' })],
      ['header pairs', [['X-My-Default-Header', '2']]],
    ])('keep %s next to the custom headers env variable', async (_kind, defaultHeaders) => {
      process.env['X_TWITTER_SCRAPER_CUSTOM_HEADERS'] = 'X-From-Env: 1';
      const envClient = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        defaultHeaders,
        apiKey: 'My API Key',
      });
      const { req } = await envClient.buildRequest({ path: '/foo', method: 'post' });
      expect(req.headers.get('x-my-default-header')).toEqual('2');
      expect(req.headers.get('x-from-env')).toEqual('1');
    });
  });

  test('an API promise resolves through Promise.all, Promise.resolve and finally', async () => {
    const client = new XTwitterScraper({
      apiKey: 'My API Key',
      bearerToken: null,
      fetch: () => Promise.resolve(Response.json({ ok: true })),
    });

    const [fromAll] = await Promise.all([client.get('/foo')]);

    expect(fromAll).toEqual({ ok: true });
    await expect(Promise.resolve(client.get('/foo'))).resolves.toEqual({ ok: true });
    expect(await client.get('/foo').finally(() => undefined)).toEqual({ ok: true });
  });

  test('requests name the SDK in X-Xquik-SDK and keep the language header', async () => {
    let capturedRequest: RequestInit | undefined;
    const testFetch = (_url: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
      capturedRequest = init;
      return Promise.resolve(
        new Response(JSON.stringify({}), { headers: { 'Content-Type': 'application/json' } }),
      );
    };
    const client = new XTwitterScraper({
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: testFetch,
    });

    await client.request({ path: '/foo', method: 'get' });

    const headers = headersOf(capturedRequest);
    expect(headers.get('x-xquik-sdk')).toEqual('js');
    expect(headers.get('x-stainless-lang')).toEqual('js');
  });

  describe('logging', () => {
    const env = process.env;

    beforeEach(() => {
      process.env = { ...env };
      process.env['X_TWITTER_SCRAPER_LOG'] = undefined;
    });

    afterEach(() => {
      process.env = env;
    });

    const mockLogger = () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() });

    const forceAPIResponseForClient = async (client: XTwitterScraper) => {
      await new APIPromise(
        client,
        Promise.resolve({
          response: new Response(),
          controller: new AbortController(),
          requestLogID: 'log_000000',
          retryOfRequestLogID: undefined,
          startTime: Date.now(),
          options: {
            method: 'get',
            path: '/',
          },
        }),
      );
    };

    test('debug logs when log level is debug', async () => {
      const logger = mockLogger();

      const client = new XTwitterScraper({
        logger: logger,
        logLevel: 'debug',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      await forceAPIResponseForClient(client);
      expect(logger.debug).toHaveBeenCalled();
    });

    test('default logLevel is warn', () => {
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.logLevel).toBe('warn');
    });

    test('debug logs are skipped when log level is info', async () => {
      const logger = mockLogger();

      const client = new XTwitterScraper({
        logger: logger,
        logLevel: 'info',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      await forceAPIResponseForClient(client);
      expect(logger.debug).not.toHaveBeenCalled();
    });

    test('debug logs happen with debug env var', async () => {
      const logger = mockLogger();

      process.env['X_TWITTER_SCRAPER_LOG'] = 'debug';
      const client = new XTwitterScraper({
        logger: logger,
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.logLevel).toBe('debug');

      await forceAPIResponseForClient(client);
      expect(logger.debug).toHaveBeenCalled();
    });

    test('warn when env var level is invalid', () => {
      const logger = mockLogger();

      process.env['X_TWITTER_SCRAPER_LOG'] = 'not a log level';
      const client = new XTwitterScraper({
        logger: logger,
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.logLevel).toBe('warn');
      expect(logger.warn).toHaveBeenCalledWith(
        'process.env[\'X_TWITTER_SCRAPER_LOG\'] was set to "not a log level", expected one of ["off","error","warn","info","debug"]',
      );
    });

    test('client log level overrides env var', async () => {
      const logger = mockLogger();

      process.env['X_TWITTER_SCRAPER_LOG'] = 'debug';
      const client = new XTwitterScraper({
        logger: logger,
        logLevel: 'off',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      await forceAPIResponseForClient(client);
      expect(logger.debug).not.toHaveBeenCalled();
    });

    test('no warning logged for invalid env var level + valid client level', () => {
      const logger = mockLogger();

      process.env['X_TWITTER_SCRAPER_LOG'] = 'not a log level';
      const client = new XTwitterScraper({
        logger: logger,
        logLevel: 'debug',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.logLevel).toBe('debug');
      expect(logger.warn).not.toHaveBeenCalled();
    });
  });

  describe('defaultQuery', () => {
    test('with null query params given', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        defaultQuery: { apiVersion: 'foo' },
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.buildURL('/foo', null)).toEqual('http://localhost:5000/foo?apiVersion=foo');
    });

    test('multiple default query params', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        defaultQuery: { apiVersion: 'foo', hello: 'world' },
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.buildURL('/foo', null)).toEqual('http://localhost:5000/foo?apiVersion=foo&hello=world');
    });

    test('overriding with `undefined`', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        defaultQuery: { hello: 'world' },
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.buildURL('/foo', { hello: undefined })).toEqual('http://localhost:5000/foo');
    });
  });

  test('custom fetch', async () => {
    const client = new XTwitterScraper({
      baseURL: 'http://localhost:5000/',
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: (url) => {
        return Promise.resolve(
          new Response(JSON.stringify({ url, custom: true }), {
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      },
    });

    const response = await client.get('/foo');
    expect(response).toEqual({ url: 'http://localhost:5000/foo', custom: true });
  });

  test('explicit global fetch', () => {
    expect(
      () =>
        new XTwitterScraper({
          baseURL: 'http://localhost:5000/',
          apiKey: 'My API Key',
          bearerToken: 'My Bearer Token',
          fetch: defaultFetch,
        }),
    ).not.toThrow();
  });

  test('custom signal', async () => {
    const client = new XTwitterScraper({
      baseURL: process.env['TEST_API_BASE_URL'] ?? 'http://127.0.0.1:4010',
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: (...args) => {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            defaultFetch(...args).then(resolve, reject);
          }, 300);
        });
      },
    });

    const controller = new AbortController();
    setTimeout(() => {
      controller.abort();
    }, 200);

    const spy = vi.spyOn(client, 'request');

    await expect(client.get('/foo', { signal: controller.signal })).rejects.toThrow(APIUserAbortError);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  test('normalized method', async () => {
    let capturedRequest: RequestInit | undefined;
    const testFetch = (_url: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
      capturedRequest = init;
      return Promise.resolve(
        new Response(JSON.stringify({}), { headers: { 'Content-Type': 'application/json' } }),
      );
    };

    const client = new XTwitterScraper({
      baseURL: 'http://localhost:5000/',
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: testFetch,
    });

    await client.patch('/foo');
    expect(capturedRequest?.method).toEqual('PATCH');
  });

  describe('baseUrl', () => {
    test('trailing slash', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/custom/path/',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.buildURL('/foo', null)).toEqual('http://localhost:5000/custom/path/foo');
    });

    test('no trailing slash', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/custom/path',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.buildURL('/foo', null)).toEqual('http://localhost:5000/custom/path/foo');
    });

    afterEach(() => {
      process.env['X_TWITTER_SCRAPER_BASE_URL'] = undefined;
    });

    test('explicit option', () => {
      const client = new XTwitterScraper({
        baseURL: 'https://example.com',
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });
      expect(client.baseURL).toEqual('https://example.com');
    });

    test('env variable', () => {
      process.env['X_TWITTER_SCRAPER_BASE_URL'] = 'https://example.com/from_env';
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.baseURL).toEqual('https://example.com/from_env');
    });

    test('empty env variable', () => {
      process.env['X_TWITTER_SCRAPER_BASE_URL'] = '';
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.baseURL).toEqual('https://xquik.com/api/v1');
    });

    test('blank env variable', () => {
      process.env['X_TWITTER_SCRAPER_BASE_URL'] = '  ';
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.baseURL).toEqual('https://xquik.com/api/v1');
    });

    test('in request options', () => {
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.buildURL('/foo', null, 'https://xquik.com/option')).toEqual(
        'https://xquik.com/option/foo',
      );
    });

    test('in request options overridden by client options', () => {
      const client = new XTwitterScraper({
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
        baseURL: 'http://localhost:5000/client',
      });
      expect(client.buildURL('/foo', null, 'http://localhost:5000/option')).toEqual(
        'http://localhost:5000/client/foo',
      );
    });

    test('in request options overridden by env variable', () => {
      process.env['X_TWITTER_SCRAPER_BASE_URL'] = 'http://localhost:5000/env';
      const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
      expect(client.buildURL('/foo', null, 'http://localhost:5000/option')).toEqual(
        'http://localhost:5000/env/foo',
      );
    });
  });

  test('maxRetries option is correctly set', () => {
    const client = new XTwitterScraper({
      maxRetries: 4,
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
    });
    expect(client.maxRetries).toEqual(4);

    const client2 = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
    expect(client2.maxRetries).toEqual(2);
  });

  describe('withOptions', () => {
    test('creates a new client with overridden options', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        maxRetries: 3,
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      const newClient = client.withOptions({
        maxRetries: 5,
        baseURL: 'http://localhost:5001/',
      });

      expect(newClient.maxRetries).toEqual(5);
      expect(newClient.baseURL).toEqual('http://localhost:5001/');

      expect(client.maxRetries).toEqual(3);
      expect(client.baseURL).toEqual('http://localhost:5000/');

      expect(newClient).not.toBe(client);
      expect(newClient.constructor).toBe(client.constructor);
    });

    test('inherits options from the parent client', async () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        defaultHeaders: { 'X-Test-Header': 'test-value' },
        defaultQuery: { 'test-param': 'test-value' },
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      const newClient = client.withOptions({
        baseURL: 'http://localhost:5001/',
      });

      expect(newClient.buildURL('/foo', null)).toEqual('http://localhost:5001/foo?test-param=test-value');

      const { req } = await newClient.buildRequest({ path: '/foo', method: 'get' });
      expect(req.headers.get('x-test-header')).toEqual('test-value');
    });

    test('respects runtime property changes when creating new client', () => {
      const client = new XTwitterScraper({
        baseURL: 'http://localhost:5000/',
        timeout: 1000,
        apiKey: 'My API Key',
        bearerToken: 'My Bearer Token',
      });

      client.baseURL = 'http://localhost:6000/';
      client.timeout = 2000;

      const newClient = client.withOptions({
        maxRetries: 10,
      });

      expect(newClient.baseURL).toEqual('http://localhost:6000/');
      expect(newClient.timeout).toEqual(2000);
      expect(newClient.maxRetries).toEqual(10);

      expect(client.baseURL).toEqual('http://localhost:6000/');
      expect(client.timeout).toEqual(2000);
      expect(client.maxRetries).not.toEqual(10);

      expect(newClient.buildURL('/bar', null)).toEqual('http://localhost:6000/bar');
    });

    test('keeps the subclass of the parent client', () => {
      class Subclient extends XTwitterScraper {}
      const client = new Subclient({ apiKey: 'My API Key', bearerToken: null });

      expect(client.withOptions({ maxRetries: 1 })).toBeInstanceOf(Subclient);
    });

    test('rejects a subclass whose constructor returns another class', () => {
      class Forwarding extends XTwitterScraper {
        constructor(options: ConstructorParameters<typeof XTwitterScraper>[0]) {
          super(options);
          if (options?.maxRetries === 1) return new XTwitterScraper(options);
        }
      }
      const client = new Forwarding({ apiKey: 'My API Key', bearerToken: null });

      expect(() => client.withOptions({ maxRetries: 1 })).toThrow(XTwitterScraper.XTwitterScraperError);
    });
  });

  test('with environment variable arguments', () => {
    process.env['X_TWITTER_SCRAPER_API_KEY'] = 'My API Key';
    process.env['X_TWITTER_SCRAPER_BEARER_TOKEN'] = 'My Bearer Token';
    const client = new XTwitterScraper();
    expect(client.apiKey).toBe('My API Key');
    expect(client.bearerToken).toBe('My Bearer Token');
  });

  test('with overridden environment variable arguments', () => {
    process.env['X_TWITTER_SCRAPER_API_KEY'] = 'another My API Key';
    process.env['X_TWITTER_SCRAPER_BEARER_TOKEN'] = 'another My Bearer Token';
    const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });
    expect(client.apiKey).toBe('My API Key');
    expect(client.bearerToken).toBe('My Bearer Token');
  });
});

describe('request building', () => {
  const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });

  describe('custom headers', () => {
    test('handles undefined', async () => {
      const { req } = await client.buildRequest({
        path: '/foo',
        method: 'post',
        body: { value: 'hello' },
        headers: { 'X-Foo': 'baz', 'x-foo': 'bar', 'x-Foo': undefined, 'x-baz': 'bam', 'X-Baz': null },
      });
      expect(req.headers.get('x-foo')).toEqual('bar');
      expect(req.headers.get('x-Foo')).toEqual('bar');
      expect(req.headers.get('X-Foo')).toEqual('bar');
      expect(req.headers.get('x-baz')).toEqual(null);
    });
  });
});

describe('default encoder', () => {
  const client = new XTwitterScraper({ apiKey: 'My API Key', bearerToken: 'My Bearer Token' });

  class Serializable {
    toJSON() {
      return { $type: 'Serializable' };
    }
  }
  class Collection<T> {
    readonly #things: T[];
    constructor(things: T[]) {
      this.#things = Array.from(things);
    }
    toJSON() {
      return Array.from(this.#things);
    }
    [Symbol.iterator]() {
      return this.#things[Symbol.iterator];
    }
  }
  for (const jsonValue of [{}, [], { __proto__: null }, new Serializable(), new Collection(['item'])]) {
    test(`serializes ${util.inspect(jsonValue)} as json`, async () => {
      const { req } = await client.buildRequest({
        path: '/foo',
        method: 'post',
        body: jsonValue,
      });
      expect(req.headers).toBeInstanceOf(Headers);
      expect(req.headers.get('content-type')).toEqual('application/json');
      expect(req.body).toBe(JSON.stringify(jsonValue));
    });
  }

  const encoder = new TextEncoder();
  const asyncIterable = asyncValues([encoder.encode('a\n'), encoder.encode('b\n'), encoder.encode('c\n')]);
  for (const streamValue of [
    [encoder.encode('a\nb\nc\n')][Symbol.iterator](),
    new Response('a\nb\nc\n').body,
    asyncIterable,
  ]) {
    test(`converts ${util.inspect(streamValue)} to ReadableStream`, async () => {
      const { req } = await client.buildRequest({
        path: '/foo',
        method: 'post',
        body: streamValue,
      });
      expect(req.headers).toBeInstanceOf(Headers);
      expect(req.headers.get('content-type')).toEqual(null);
      expect(req.body).toBeInstanceOf(ReadableStream);
      expect(await new Response(req.body).text()).toBe('a\nb\nc\n');
    });
  }

  test(`can set content-type for ReadableStream`, async () => {
    const { req } = await client.buildRequest({
      path: '/foo',
      method: 'post',
      body: new Response('a\nb\nc\n').body,
      headers: { 'Content-Type': 'text/plain' },
    });
    expect(req.headers).toBeInstanceOf(Headers);
    expect(req.headers.get('content-type')).toEqual('text/plain');
    expect(req.body).toBeInstanceOf(ReadableStream);
    expect(await new Response(req.body).text()).toBe('a\nb\nc\n');
  });
});

describe('retries', () => {
  const retriedTwice = (defaultHeaders?: Record<string, string | null>) => {
    let count = 0;
    let captured: RequestInit | undefined;
    const testFetch = (_url: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
      count++;
      if (count <= 2) {
        return Promise.resolve(new Response(undefined, { status: 429, headers: { 'Retry-After': '0.1' } }));
      }
      captured = init;
      return Promise.resolve(
        new Response(JSON.stringify({ a: 1 }), { headers: { 'Content-Type': 'application/json' } }),
      );
    };
    const client = new XTwitterScraper({
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: testFetch,
      maxRetries: 4,
      ...(defaultHeaders === undefined ? {} : { defaultHeaders }),
    });
    return { client, capturedRequest: () => captured, count: () => count };
  };

  test('retry on timeout', async () => {
    let count = 0;
    const testFetch = async (
      _url: string | URL | Request,
      { signal }: RequestInit = {},
    ): Promise<Response> => {
      if (count++ === 0) {
        return await new Promise((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new Error('timed out'));
          });
        });
      }
      return new Response(JSON.stringify({ a: 1 }), { headers: { 'Content-Type': 'application/json' } });
    };

    const client = new XTwitterScraper({
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      timeout: 10,
      fetch: testFetch,
    });

    expect(await client.request({ path: '/foo', method: 'get' })).toEqual({ a: 1 });
    expect(count).toEqual(2);
    expect(
      await client
        .request({ path: '/foo', method: 'get' })
        .asResponse()
        .then((r) => r.text()),
    ).toEqual(JSON.stringify({ a: 1 }));
    expect(count).toEqual(3);
  });

  test('retry count header', async () => {
    const { client, capturedRequest, count } = retriedTwice();

    expect(await client.request({ path: '/foo', method: 'get' })).toEqual({ a: 1 });

    expect(headersOf(capturedRequest()).get('x-stainless-retry-count')).toEqual('2');
    expect(count()).toEqual(3);
  });

  test('omit retry count header', async () => {
    const { client, capturedRequest } = retriedTwice();

    expect(
      await client.request({
        path: '/foo',
        method: 'get',
        headers: { 'X-Stainless-Retry-Count': null },
      }),
    ).toEqual({ a: 1 });

    expect(headersOf(capturedRequest()).has('x-stainless-retry-count')).toBe(false);
  });

  test('omit retry count header by default', async () => {
    const { client, capturedRequest } = retriedTwice({ 'X-Stainless-Retry-Count': null });

    expect(
      await client.request({
        path: '/foo',
        method: 'get',
      }),
    ).toEqual({ a: 1 });

    expect(headersOf(capturedRequest())).not.toHaveProperty('x-stainless-retry-count');
  });

  test('overwrite retry count header', async () => {
    const { client, capturedRequest } = retriedTwice();

    expect(
      await client.request({
        path: '/foo',
        method: 'get',
        headers: { 'X-Stainless-Retry-Count': '42' },
      }),
    ).toEqual({ a: 1 });

    expect(headersOf(capturedRequest()).get('x-stainless-retry-count')).toEqual('42');
  });

  test.each([
    ['retry-after', 'Retry-After', '0.1'],
    ['retry-after-ms', 'Retry-After-Ms', '10'],
  ])('retry on 429 with %s', async (_name, header, value) => {
    let count = 0;
    const testFetch = (): Promise<Response> => {
      if (count++ === 0) {
        return Promise.resolve(new Response(undefined, { status: 429, headers: { [header]: value } }));
      }
      return Promise.resolve(
        new Response(JSON.stringify({ a: 1 }), { headers: { 'Content-Type': 'application/json' } }),
      );
    };

    const client = new XTwitterScraper({
      apiKey: 'My API Key',
      bearerToken: 'My Bearer Token',
      fetch: testFetch,
    });

    expect(await client.request({ path: '/foo', method: 'get' })).toEqual({ a: 1 });
    expect(count).toEqual(2);
    expect(
      await client
        .request({ path: '/foo', method: 'get' })
        .asResponse()
        .then((r) => r.text()),
    ).toEqual(JSON.stringify({ a: 1 }));
    expect(count).toEqual(3);
  });
});
