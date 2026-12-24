// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import type { Fetch, RequestInfo, RequestInit } from './builtin-types';
import { CancelReadableStream } from './shims';

const MAX_REDIRECTS = 20;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const BODY_HEADERS = [
  'content-encoding',
  'content-language',
  'content-length',
  'content-location',
  'content-type',
];
const ORIGIN_HEADERS = ['authorization', 'cookie', 'idempotency-key', 'proxy-authorization', 'x-api-key'];

const becomesGet = (status: number, method: string): boolean =>
  status === 303 ?
    method !== 'GET' && method !== 'HEAD'
  : (status === 301 || status === 302) && method === 'POST';

/** Follows HTTP redirects and removes credential and idempotency headers once the origin changes. */
export async function fetchWithRedirects(
  fetch: Fetch,
  input: RequestInfo,
  init: RequestInit,
  canResendBody: boolean,
): Promise<Response> {
  if (init.redirect === 'manual' || init.redirect === 'error') return await fetch(input, init);

  const request: RequestInit = { ...init, redirect: 'manual' };
  let url = typeof input === 'object' && 'url' in input ? input.url : input;
  let response = await fetch(input, request);

  for (let redirects = 0; REDIRECT_STATUSES.has(response.status); redirects += 1) {
    const location = response.headers.get('location');
    if (location === null) break;

    await CancelReadableStream(response.body);
    if (redirects === MAX_REDIRECTS) {
      throw new TypeError(`Stopped after ${String(MAX_REDIRECTS)} redirects.`);
    }

    const target = new URL(location, url);
    if (target.protocol !== 'https:' && target.protocol !== 'http:') {
      throw new TypeError(`Cannot follow a redirect to unsupported protocol "${target.protocol}".`);
    }

    const headers = new Headers(request.headers);
    if (becomesGet(response.status, request.method ?? 'GET')) {
      request.method = 'GET';
      delete request.body;
      for (const name of BODY_HEADERS) headers.delete(name);
    } else if (!canResendBody && request.body !== undefined) {
      throw new TypeError('Cannot resend a streamed request body after a redirect.');
    }
    if (target.origin !== new URL(url).origin) {
      if (request.body !== undefined && request.body !== null) {
        throw new TypeError('Cannot resend a request body to another origin after a redirect.');
      }
      for (const name of ORIGIN_HEADERS) headers.delete(name);
    }
    request.headers = headers;

    url = target.href;
    response = await fetch(url, request);
    Object.defineProperty(response, 'redirected', { value: true });
  }

  return response;
}
