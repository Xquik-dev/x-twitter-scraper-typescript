// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { XTwitterScraperError } from 'x-twitter-scraper';
import { createPathTagFunction, encodeURIPath } from 'x-twitter-scraper/internal/utils/path';
import { inspect } from 'node:util';
import { runInNewContext } from 'node:vm';
import { fixtureClient } from './fixture-client';
import { valueAt } from './value-at';

describe('path template tag function', () => {
  test('validates input', () => {
    const testParams = ['', '.', '..', 'x', '%2e', '%2E', '%2e%2e', '%2E%2e', '%2e%2E', '%2E%2E'];
    const testCases = [
      ['/path_params/', '/a'],
      ['/path_params/', '/'],
      ['/path_params/', ''],
      ['', '/a'],
      ['', '/'],
      ['', ''],
      ['a'],
      [''],
      ['/path_params/', ':initiate'],
      ['/path_params/', '.json'],
      ['/path_params/', '?beta=true'],
      ['/path_params/', '.?beta=true'],
      ['/path_params/', '/', '/download'],
      ['/path_params/', '-', '/download'],
      ['/path_params/', '', '/download'],
      ['/path_params/', '.', '/download'],
      ['/path_params/', '..', '/download'],
      ['/plain/path'],
    ];

    function paramPermutations(len: number): string[][] {
      if (len === 0) return [];
      if (len === 1) return testParams.map((e) => [e]);
      const rest = paramPermutations(len - 1);
      return testParams.flatMap((e) => rest.map((r) => [e, ...r]));
    }

    const rawPath = createPathTagFunction((s) => s);

    const emptyObject = {};
    const mathObject = Math;
    const numberObject: unknown = Object(0);
    const stringObject: unknown = Object('');
    const basicClass = new (class {
      readonly label = 'basic';
    })();
    const classWithToString = new (class {
      toString() {
        return 'ok';
      }
    })();

    expect(() => rawPath`/a/${null}/b`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Null is not a valid path parameter\n' +
        '/a/null/b\n' +
        '   ^^^^',
    );
    expect(() => rawPath`/a/${undefined}/b`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Undefined is not a valid path parameter\n' +
        '/a/undefined/b\n' +
        '   ^^^^^^^^^',
    );
    expect(() => rawPath`/a/${emptyObject}/b`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Object is not a valid path parameter\n' +
        '/a/[object Object]/b\n' +
        '   ^^^^^^^^^^^^^^^',
    );
    expect(() => rawPath`?${mathObject}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Math is not a valid path parameter\n' +
        '?[object Math]\n' +
        ' ^^^^^^^^^^^^^',
    );
    expect(() => rawPath`/${basicClass}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Object is not a valid path parameter\n' +
        '/[object Object]\n' +
        ' ^^^^^^^^^^^^^^',
    );
    expect(() => rawPath`/../${''}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value ".." can\'t be safely passed as a path parameter\n' +
        '/../\n' +
        ' ^^',
    );
    expect(() => rawPath`/../${{}}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value ".." can\'t be safely passed as a path parameter\n' +
        'Value of type Object is not a valid path parameter\n' +
        '/../[object Object]\n' +
        ' ^^ ^^^^^^^^^^^^^^',
    );

    expect(rawPath`/${0}`).toBe('/0');
    expect(rawPath`/${''}`).toBe('/');
    expect(rawPath`/${numberObject}`).toBe('/0');
    expect(rawPath`${stringObject}/`).toBe('/');
    expect(rawPath`/${classWithToString}`).toBe('/ok');

    const newRealm: unknown = runInNewContext(`({
      Object,
      object: Object(),
      math: Math,
      number: Object(0),
      string: Object(''),
      classInstance: new (class extends Object {})(),
      classWithToString: new (class extends Object {
        toString() {
          return 'ok';
        }
      })(),
    })`);
    expect(valueAt(newRealm, ['Object'])).not.toBe(Object);

    const crossRealmObject = valueAt(newRealm, ['object']);
    const crossRealmMathObject = valueAt(newRealm, ['math']);
    const crossRealmNumber = valueAt(newRealm, ['number']);
    const crossRealmString = valueAt(newRealm, ['string']);
    const crossRealmClass = valueAt(newRealm, ['classInstance']);
    const crossRealmClassWithToString = valueAt(newRealm, ['classWithToString']);

    expect(() => rawPath`/a/${crossRealmObject}/b`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Object is not a valid path parameter\n' +
        '/a/[object Object]/b\n' +
        '   ^^^^^^^^^^^^^^^',
    );
    expect(() => rawPath`?${crossRealmMathObject}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Math is not a valid path parameter\n' +
        '?[object Math]\n' +
        ' ^^^^^^^^^^^^^',
    );
    expect(() => rawPath`/${crossRealmClass}`).toThrow(
      'Path parameters result in path with invalid segments:\n' +
        'Value of type Object is not a valid path parameter\n' +
        '/[object Object]\n' +
        ' ^^^^^^^^^^^^^^^',
    );

    expect(rawPath`/${crossRealmNumber}`).toBe('/0');
    expect(rawPath`${crossRealmString}/`).toBe('/');
    expect(rawPath`/${crossRealmClassWithToString}`).toBe('/ok');

    const results: {
      [pathParts: string]: {
        [params: string]: { valid: boolean; result?: string; error?: string };
      };
    } = {};

    for (const pathParts of testCases) {
      const pathResults: Record<string, { valid: boolean; result?: string; error?: string }> = {};
      results[JSON.stringify(pathParts)] = pathResults;
      for (const params of paramPermutations(pathParts.length - 1)) {
        const stringRaw = String.raw({ raw: pathParts }, ...params);
        const plainString = String.raw(
          { raw: pathParts.map((e) => e.replace(/\./g, 'x')) },
          ...params.map((e) => 'X'.repeat(e.length)),
        );
        const normalizedStringRaw = new URL(stringRaw, 'https://example.com').href;
        const normalizedPlainString = new URL(plainString, 'https://example.com').href;
        const pathResultsKey = JSON.stringify(params);
        try {
          const result = rawPath(pathParts, ...params);
          expect(result).toBe(stringRaw);
          expect(normalizedStringRaw.length).toBe(normalizedPlainString.length);
          pathResults[pathResultsKey] = {
            valid: true,
            result,
          };
        } catch (e) {
          const error = String(e);
          expect(error).toMatch(/Path parameters result in path with invalid segment/);
          expect(normalizedStringRaw.length).not.toBe(normalizedPlainString.length);
          pathResults[pathResultsKey] = {
            valid: false,
            error,
          };
        }
      }
    }

    expect(results).toMatchObject({
      '["/path_params/","/a"]': {
        '["x"]': { valid: true, result: '/path_params/x/a' },
        '[""]': { valid: true, result: '/path_params//a' },
        '["%2E%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E%2e" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E%2e/a\n' +
            '             ^^^^^^',
        },
        '["%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E/a\n' +
            '             ^^^',
        },
      },
      '["/path_params/","/"]': {
        '["x"]': { valid: true, result: '/path_params/x/' },
        '[""]': { valid: true, result: '/path_params//' },
        '["%2e%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2e%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2e%2E/\n' +
            '             ^^^^^^',
        },
        '["%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2e" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2e/\n' +
            '             ^^^',
        },
      },
      '["/path_params/",""]': {
        '[""]': { valid: true, result: '/path_params/' },
        '["x"]': { valid: true, result: '/path_params/x' },
        '["%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E\n' +
            '             ^^^',
        },
        '["%2E%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E%2e" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E%2e\n' +
            '             ^^^^^^',
        },
      },
      '["","/a"]': {
        '[""]': { valid: true, result: '/a' },
        '["x"]': { valid: true, result: 'x/a' },
        '["%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E" can\'t be safely passed as a path parameter\n%2E/a\n^^^',
        },
        '["%2e%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2e%2E" can\'t be safely passed as a path parameter\n' +
            '%2e%2E/a\n' +
            '^^^^^^',
        },
      },
      '["","/"]': {
        '["x"]': { valid: true, result: 'x/' },
        '[""]': { valid: true, result: '/' },
        '["%2E%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E%2e" can\'t be safely passed as a path parameter\n' +
            '%2E%2e/\n' +
            '^^^^^^',
        },
        '["."]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "." can\'t be safely passed as a path parameter\n' +
            './\n^',
        },
      },
      '["",""]': {
        '[""]': { valid: true, result: '' },
        '["x"]': { valid: true, result: 'x' },
        '[".."]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value ".." can\'t be safely passed as a path parameter\n' +
            '..\n^^',
        },
        '["."]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "." can\'t be safely passed as a path parameter\n' +
            '.\n^',
        },
      },
      '["a"]': {},
      '[""]': {},
      '["/path_params/",":initiate"]': {
        '[""]': { valid: true, result: '/path_params/:initiate' },
        '["."]': { valid: true, result: '/path_params/.:initiate' },
      },
      '["/path_params/",".json"]': {
        '["x"]': { valid: true, result: '/path_params/x.json' },
        '["."]': { valid: true, result: '/path_params/..json' },
      },
      '["/path_params/","?beta=true"]': {
        '["x"]': { valid: true, result: '/path_params/x?beta=true' },
        '[""]': { valid: true, result: '/path_params/?beta=true' },
        '["%2E%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E%2E?beta=true\n' +
            '             ^^^^^^',
        },
        '["%2e%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2e%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2e%2E?beta=true\n' +
            '             ^^^^^^',
        },
      },
      '["/path_params/",".?beta=true"]': {
        '[".."]': { valid: true, result: '/path_params/...?beta=true' },
        '["x"]': { valid: true, result: '/path_params/x.?beta=true' },
        '[""]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "." can\'t be safely passed as a path parameter\n' +
            '/path_params/.?beta=true\n' +
            '             ^',
        },
        '["%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2e." can\'t be safely passed as a path parameter\n' +
            '/path_params/%2e.?beta=true\n' +
            '             ^^^^',
        },
      },
      '["/path_params/","/","/download"]': {
        '["",""]': { valid: true, result: '/path_params///download' },
        '["","x"]': { valid: true, result: '/path_params//x/download' },
        '[".","%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "." can\'t be safely passed as a path parameter\n' +
            'Value "%2e" can\'t be safely passed as a path parameter\n' +
            '/path_params/./%2e/download\n' +
            '             ^ ^^^',
        },
        '["%2E%2e","%2e"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E%2e" can\'t be safely passed as a path parameter\n' +
            'Value "%2e" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E%2e/%2e/download\n' +
            '             ^^^^^^ ^^^',
        },
      },
      '["/path_params/","-","/download"]': {
        '["","%2e"]': { valid: true, result: '/path_params/-%2e/download' },
        '["%2E",".."]': { valid: true, result: '/path_params/%2E-../download' },
      },
      '["/path_params/","","/download"]': {
        '["%2E%2e","%2e%2E"]': { valid: true, result: '/path_params/%2E%2e%2e%2E/download' },
        '["%2E",".."]': { valid: true, result: '/path_params/%2E../download' },
        '["","%2E"]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E" can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E/download\n' +
            '             ^^^',
        },
        '["%2E","."]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "%2E." can\'t be safely passed as a path parameter\n' +
            '/path_params/%2E./download\n' +
            '             ^^^^',
        },
      },
      '["/path_params/",".","/download"]': {
        '["%2e%2e",""]': { valid: true, result: '/path_params/%2e%2e./download' },
        '["","%2e%2e"]': { valid: true, result: '/path_params/.%2e%2e/download' },
        '["",""]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value "." can\'t be safely passed as a path parameter\n' +
            '/path_params/./download\n' +
            '             ^',
        },
        '["","."]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value ".." can\'t be safely passed as a path parameter\n' +
            '/path_params/../download\n' +
            '             ^^',
        },
      },
      '["/path_params/","..","/download"]': {
        '["","%2E"]': { valid: true, result: '/path_params/..%2E/download' },
        '["","x"]': { valid: true, result: '/path_params/..x/download' },
        '["",""]': {
          valid: false,
          error:
            'Error: Path parameters result in path with invalid segments:\n' +
            'Value ".." can\'t be safely passed as a path parameter\n' +
            '/path_params/../download\n' +
            '             ^^',
        },
      },
    });
  });
});

describe('encodeURIPath', () => {
  const testCases: string[] = [
    '',
    ...Array.from({ length: 0x7f }, (_, i) => String.fromCharCode(i)),
    'å',
    '😃',
  ];

  for (const param of testCases) {
    test('properly encodes ' + inspect(param), () => {
      const encoded = encodeURIPath(param);
      const naiveEncoded = encodeURIComponent(param);
      expect(naiveEncoded.length).toBeGreaterThanOrEqual(encoded.length);
      expect(decodeURIComponent(encoded)).toBe(param);
    });
  }

  test("leaves ':' intact", () => {
    expect(encodeURIPath(':')).toBe(':');
  });

  test("leaves '@' intact", () => {
    expect(encodeURIPath('@')).toBe('@');
  });
});

describe('path parameters in service requests', () => {
  test.each([
    ['../', '..%2F'],
    ['/', '%2F'],
    ['\\', '%5C'],
    ['?', '%3F'],
    ['#', '%23'],
    ['%2e%2E%2F%3F%23', '%252e%252E%252F%253F%2523'],
    ['../a/b?account=other#part', '..%2Fa%2Fb%3Faccount=other%23part'],
  ])('keeps %s in each path segment', async (id, encoded) => {
    const { client, requests } = fixtureClient({});

    await client.x.dm.deleteMessage(id, {
      userId: `user-${id}`,
      account: 'original',
      'Idempotency-Key': 'test-key',
    });

    expect(requests).toEqual([
      `DELETE https://xquik.test/api/v1/x/dm/user-${encoded}/messages/${encoded}?account=original`,
    ]);
  });

  test('keeps IDs, usernames and aliases between the original route segments', async () => {
    const { client, requests } = fixtureClient({});
    const id = '../a/b?c#d%2F';
    const encoded = '..%2Fa%2Fb%3Fc%23d%252F';

    await client.x.sports.retrieveBoxScore(id, { league: 'nfl', fields: 'id' });
    await client.x.getArticle(id);
    await client.x.communityNotes.listContributorNotes(id);
    await client.x.dm.retrieveHistory(id, { account: 'original' });
    await client.monitors.upsertByUsername(id, { eventTypes: ['tweet.new'] });

    expect(requests).toEqual([
      `GET https://xquik.test/api/v1/x/sports/nfl/games/${encoded}/box-score?fields=id`,
      `GET https://xquik.test/api/v1/x/articles/${encoded}`,
      `GET https://xquik.test/api/v1/x/community-notes/contributors/${encoded}/notes`,
      `GET https://xquik.test/api/v1/x/dm/${encoded}/history?account=original`,
      `PUT https://xquik.test/api/v1/monitors/username/${encoded}`,
    ]);
  });

  test.each(['.', '..'])('rejects %s in either path segment before dispatch', (id) => {
    const { client, requests } = fixtureClient({});
    const params = { account: 'original', 'Idempotency-Key': 'test-key' };

    expect(() => client.x.dm.deleteMessage(id, { ...params, userId: '123' })).toThrow(XTwitterScraperError);
    expect(() => client.x.dm.deleteMessage('123', { ...params, userId: id })).toThrow(XTwitterScraperError);
    expect(requests).toEqual([]);
  });
});
