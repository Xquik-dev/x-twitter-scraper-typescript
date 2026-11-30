// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { APIResource } from '../../core/resource';
import type { APIPromise } from '../../core/api-promise';
import type { RequestOptions } from '../../internal/request-options';
import { path } from '../../internal/utils/path';

/**
 * Connected X account management
 */
export class AccountConnectionLinks extends APIResource {
  /**
   * Creates a link to a page Xquik hosts, where a person connects an X account with
   * no Xquik signup. Your backend never receives their password or 2FA secret, and
   * the account belongs to you. Send `accountId` to reconnect 1 of your accounts
   * instead. Connecting is free. Takes a Full access API key holding
   * `connectsXAccounts`, or a dashboard session. The link works for 30 minutes, &
   * the response is the only place its token appears. A link a key made stops while
   * that key is paused or loses `connectsXAccounts`, & for good once it's revoked,
   * rotated, expired or deleted.
   *
   * @example
   * ```ts
   * const accountConnectionLink =
   *   await client.x.accountConnectionLinks.create({
   *     reference: 'user-42',
   *   });
   * ```
   */
  create(
    body: AccountConnectionLinkCreateParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<AccountConnectionLinkCreateResponse> {
    return this._client.post('/x/account-connection-links', { body, ...options });
  }

  /**
   * Reads what happened on a link. `status` reads `connected` once the person
   * finishes, with `xUserId`, `xUsername` & `health`. It never holds the token.
   * Takes a Full access API key holding `connectsXAccounts`, or a dashboard session.
   *
   * @example
   * ```ts
   * const accountConnectionLink =
   *   await client.x.accountConnectionLinks.retrieve(
   *     'xlink_AAAAAAAAAAAAAAAA',
   *   );
   * ```
   */
  retrieve(id: string, options?: RequestOptions): APIPromise<XAccountConnectionLink> {
    return this._client.get(path`/x/account-connection-links/${id}`, options);
  }

  /**
   * Lists your connect links, newest first, with `apiKeyId` naming the API key that
   * made each one, or null for a dashboard session. Use it to find and revoke the
   * links a leaked key made. It never holds a token. Takes a Full access API key
   * holding `connectsXAccounts`, or a dashboard session.
   *
   * @example
   * ```ts
   * const accountConnectionLinks =
   *   await client.x.accountConnectionLinks.list();
   * ```
   */
  list(
    query: AccountConnectionLinkListParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<AccountConnectionLinkListResponse> {
    return this._client.get('/x/account-connection-links', { query, ...options });
  }

  /**
   * Stops a link working. An account it already connected stays connected. Takes a
   * Full access API key holding `connectsXAccounts`, or a dashboard session.
   *
   * @example
   * ```ts
   * const accountConnectionLink =
   *   await client.x.accountConnectionLinks.delete(
   *     'xlink_AAAAAAAAAAAAAAAA',
   *   );
   * ```
   */
  delete(id: string, options?: RequestOptions): APIPromise<AccountConnectionLinkDeleteResponse> {
    return this._client.delete(path`/x/account-connection-links/${id}`, options);
  }
}

/**
 * A link where a person connects an X account on Xquik's page.
 */
export interface XAccountConnectionLink {
  id: string;

  accountId: string | null;

  /**
   * The ID of the API key that made the link, or null when a dashboard session made
   * it.
   */
  apiKeyId: string | null;

  completedAt: string | null;

  createdAt: string;

  expiresAt: string;

  /**
   * Why the last login didn't finish.
   */
  failure: string | null;

  health: string | null;

  object: 'x_account_connection_link';

  purpose: 'connect' | 'reconnect';

  reference: string | null;

  returnUrl: string | null;

  /**
   * `failed` means 5 logins were refused, so make a new link. `revoked` means you
   * revoked it, or the key that made it is paused, revoked, expired, no longer Full
   * access or without `connectsXAccounts`. A link whose key resumes within its 30
   * minutes reads `pending` again.
   */
  status: 'pending' | 'connecting' | 'requires_email_code' | 'connected' | 'failed' | 'expired' | 'revoked';

  xUserId: string | null;

  xUsername: string | null;

  /**
   * Present only in the response that creates the link.
   */
  url?: string;
}

/**
 * A link where a person connects an X account on Xquik's page.
 */
export interface AccountConnectionLinkCreateResponse extends XAccountConnectionLink {
  /**
   * The page to open. Its fragment holds the token, so treat it as a secret & keep
   * it out of logs.
   */
  url: string;
}

/**
 * Your connect links, newest first.
 */
export interface AccountConnectionLinkListResponse {
  hasMore: boolean;

  links: Array<XAccountConnectionLink>;

  /**
   * Pass unchanged as cursor while hasMore is true.
   */
  nextCursor?: string;
}

export interface AccountConnectionLinkDeleteResponse {
  success: true;
}

export interface AccountConnectionLinkCreateParams {
  /**
   * The ID of 1 of your X accounts. The link then reconnects that account.
   */
  accountId?: string;

  /**
   * Your own ID for this person. It comes back when you read the link.
   */
  reference?: string;

  /**
   * A public https URL the page offers as a button once the account connects. Xquik
   * never redirects by itself, & never adds the token.
   */
  returnUrl?: string;
}

export interface AccountConnectionLinkListParams {
  /**
   * Previous nextCursor. The after alias also works. Offset pagination is not
   * supported.
   */
  cursor?: string;

  /**
   * Maximum items per page, from 1 to 10,000. Default 200. Pass nextCursor as cursor
   * for the next page.
   */
  limit?: number;
}

export declare namespace AccountConnectionLinks {
  export {
    type XAccountConnectionLink as XAccountConnectionLink,
    type AccountConnectionLinkCreateResponse as AccountConnectionLinkCreateResponse,
    type AccountConnectionLinkListResponse as AccountConnectionLinkListResponse,
    type AccountConnectionLinkDeleteResponse as AccountConnectionLinkDeleteResponse,
    type AccountConnectionLinkCreateParams as AccountConnectionLinkCreateParams,
    type AccountConnectionLinkListParams as AccountConnectionLinkListParams,
  };
}
