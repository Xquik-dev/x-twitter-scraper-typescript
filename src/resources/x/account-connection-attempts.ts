import { APIResource } from '../../core/resource';
import type * as Shared from '../shared';
import type { APIPromise } from '../../core/api-promise';
import type { RequestOptions } from '../../internal/request-options';
import { path } from '../../internal/utils/path';

/**
 * Connected X account management
 */
export class AccountConnectionAttempts extends APIResource {
  /**
   * Returns progress for an X account connection attempt.
   *
   * @example
   * ```ts
   * const accountConnectionAttempt =
   *   await client.x.accountConnectionAttempts.retrieve(
   *     'xatt_0123456789abcdef0123456789abcdef',
   *   );
   * ```
   */
  retrieve(id: string, options?: RequestOptions): APIPromise<AccountConnectionAttemptRetrieveResponse> {
    return this._client.get(path`/x/account-connection-attempts/${id}`, options);
  }
}

/**
 * The connection is still in progress.
 */
export type AccountConnectionAttemptRetrieveResponse =
  | AccountConnectionAttemptRetrieveResponse.XAccountConnectionAttemptPending
  | AccountConnectionAttemptRetrieveResponse.XAccountConnectionAttemptSuccess
  | AccountConnectionAttemptRetrieveResponse.XAccountConnectionAttemptFailed
  | AccountConnectionAttemptRetrieveResponse.XAccountConnectionChallenge;

export declare namespace AccountConnectionAttemptRetrieveResponse {
  /**
   * The connection is still in progress.
   */
  export interface XAccountConnectionAttemptPending {
    id: string;

    object: 'x_account_connection_attempt';

    pollAfterMs: number;

    status: 'pending';
  }

  /**
   * The account connected successfully.
   */
  export interface XAccountConnectionAttemptSuccess {
    id: string;

    object: 'x_account_connection_attempt';

    status: 'success';

    /**
     * The connected account's ID.
     */
    accountId?: string;
  }

  /**
   * The connection reached a final failure.
   */
  export interface XAccountConnectionAttemptFailed {
    id: string;

    error: string;

    object: 'x_account_connection_attempt';

    retryable: boolean;

    status: 'failed';

    reason?: string;

    retryAfterMs?: number;
  }

  export type XAccountConnectionChallenge = Shared.XAccountConnectionChallenge;
}

export declare namespace AccountConnectionAttempts {
  export { type AccountConnectionAttemptRetrieveResponse as AccountConnectionAttemptRetrieveResponse };
}
