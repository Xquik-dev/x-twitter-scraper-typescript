// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { readString } from './globals';
import { hasOwn, isNonEmptyString } from './values';
import type { XTwitterScraper } from '../../client';
import type { RequestOptions } from '../request-options';

type LogFn = (message: string, ...rest: unknown[]) => void;
export type Logger = {
  error: LogFn;
  warn: LogFn;
  info: LogFn;
  debug: LogFn;
};
export type LogLevel = 'off' | 'error' | 'warn' | 'info' | 'debug';

const REDACTED = '***';

const levelNumbers = {
  off: 0,
  error: 200,
  warn: 300,
  info: 400,
  debug: 500,
};

export const parseLogLevel = (
  maybeLevel: string | undefined,
  sourceName: string,
  client: XTwitterScraper,
): LogLevel | undefined => {
  if (maybeLevel === undefined || maybeLevel === '') {
    return undefined;
  }
  if (hasOwn(levelNumbers, maybeLevel)) {
    return maybeLevel;
  }
  loggerFor(client).warn(
    `${sourceName} was set to ${JSON.stringify(maybeLevel)}, expected one of ${JSON.stringify(
      Object.keys(levelNumbers),
    )}`,
  );
  return undefined;
};

function noop() {}

function makeLogFn(fnLevel: keyof Logger, logger: Logger, logLevel: LogLevel) {
  if (levelNumbers[fnLevel] > levelNumbers[logLevel]) {
    return noop;
  } else {
    return logger[fnLevel].bind(logger);
  }
}

const cachedLoggers = /* @__PURE__ */ new WeakMap<Logger, [LogLevel, Logger]>();

export function loggerFor(client: XTwitterScraper): Logger {
  const logger = client.logger;
  const logLevel = client.logLevel ?? 'off';

  const cachedLogger = cachedLoggers.get(logger);
  if (cachedLogger?.[0] === logLevel) {
    return cachedLogger[1];
  }

  const levelLogger = {
    error: makeLogFn('error', logger, logLevel),
    warn: makeLogFn('warn', logger, logLevel),
    info: makeLogFn('info', logger, logLevel),
    debug: makeLogFn('debug', logger, logLevel),
  };

  cachedLoggers.set(logger, [logLevel, levelLogger]);

  return levelLogger;
}

// Any other header may carry a credential, so only its name reaches the log.
const LOGGED_HEADERS: ReadonlySet<string> = /* @__PURE__ */ new Set([
  'accept',
  'content-length',
  'content-type',
  'date',
  'retry-after',
  'retry-after-ms',
  'user-agent',
  'x-request-id',
  'x-should-retry',
  'x-stainless-arch',
  'x-stainless-lang',
  'x-stainless-os',
  'x-stainless-package-version',
  'x-stainless-retry-count',
  'x-stainless-runtime',
  'x-stainless-runtime-version',
  'x-stainless-timeout',
  'x-xquik-sdk',
]);

const formatHeaders = (headers: Headers | Record<string, string> = {}): Record<string, string> =>
  Object.fromEntries(
    (headers instanceof Headers ? [...headers] : Object.entries(headers)).map(([name, value]) => [
      name,
      LOGGED_HEADERS.has(name.toLowerCase()) ? value : REDACTED,
    ]),
  );

/** Keeps the origin, query parameter names and, by default, the path of an HTTP URL. */
export const formatURL = (value: string, keepPath = true): string => {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return REDACTED;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return `${url.protocol}${REDACTED}`;
  const names = [...new Set(url.searchParams.keys())];
  const query = names.map((name) => `${encodeURIComponent(name)}=${REDACTED}`).join('&');
  return `${url.origin}${keepPath ? url.pathname : `/${REDACTED}`}${query === '' ? '' : `?${query}`}`;
};

// The server picks a redirect's target, whose path can hold a signed or one-time link.
const formatResponse = (response: Response) => ({
  url: formatURL(response.url, !response.redirected),
  status: response.status,
  headers: formatHeaders(response.headers),
});

// An error's message can quote the URL or body it failed on.
const formatError = (error: Error) => ({
  name: error.name,
  code: readString(error, 'code') ?? readString(error.cause, 'code'),
});

/**
 * Builds the details of a log message. Bodies, options and error messages can hold credentials the SDK
 * cannot recognize, so this copies only the fields it names.
 */
export const formatRequestDetails = (input: {
  retryOfRequestLogID?: string | undefined;
  request?: { method: string; url: string; headers: Headers; options: RequestOptions };
  url?: string;
  response?: Response;
  error?: Error;
  durationMs?: number;
}) => {
  const { retryOfRequestLogID, request, url, response, error, durationMs } = input;
  return {
    ...(isNonEmptyString(retryOfRequestLogID) && { retryOf: retryOfRequestLogID }),
    ...(request !== undefined && {
      method: request.method,
      url: formatURL(request.url),
      options: {
        maxRetries: request.options.maxRetries,
        stream: request.options.stream,
        timeout: request.options.timeout,
      },
      headers: formatHeaders(request.headers),
    }),
    ...(url !== undefined && { url: formatURL(url) }),
    ...(response !== undefined && formatResponse(response)),
    ...(error !== undefined && { error: formatError(error) }),
    ...(durationMs !== undefined && { durationMs }),
  };
};
