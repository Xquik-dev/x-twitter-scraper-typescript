// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { APIResource } from '../../core/resource';
import type * as Shared from '../shared';
import * as PostsAPI from './posts';
import {
  type PostCreateParams,
  type PostDeleteResponse,
  type PostEventType,
  type PostListParams,
  type MonitorPostDeleted,
  type MonitorPostEdit,
  type MonitorPostMetricChange,
  type PostListResponse,
  type PostMetricPoint,
  type PostMetricReading,
  type PostMetrics,
  type PostMonitor,
  type PostMonitorMetrics,
  type PostMonitorMetricsBucket,
  type PostMonitorMetricsBucketMetrics,
  type PostRetrieveMetricsParams,
  type PostUpdateParams,
  Posts,
} from './posts';
import * as KeywordsAPI from './keywords';
import {
  type KeywordCreateParams,
  type KeywordCreateResponse,
  type KeywordDeactivateResponse,
  type KeywordListParams,
  type KeywordListResponse,
  type KeywordMonitor,
  type KeywordRetrieveResponse,
  type KeywordUpdateParams,
  type KeywordUpdateResponse,
  Keywords,
} from './keywords';
import type { APIPromise } from '../../core/api-promise';
import type { RequestOptions } from '../../internal/request-options';
import { path } from '../../internal/utils/path';

/**
 * X account, keyword, and post monitoring
 */
export class Monitors extends APIResource {
  keywords: KeywordsAPI.Keywords = new KeywordsAPI.Keywords(this._client);
  posts: PostsAPI.Posts = new PostsAPI.Posts(this._client);

  /**
   * Creates an account monitor, with no count limit. Active account monitors check
   * every 1 to 3 seconds for accounts that posted within 2 hours and about every 10
   * seconds for quieter accounts, for 40 credits an hour, events & webhook
   * deliveries included. That hourly price is a monitor's only charge. Creation
   * needs the 40 credits of the first hour.
   *
   * @example
   * ```ts
   * const monitor = await client.monitors.create({
   *   eventTypes: ['tweet.new', 'tweet.reply'],
   *   username: 'elonmusk',
   *   name: 'Launch watch',
   * });
   * ```
   */
  create(body: MonitorCreateParams, options?: RequestOptions): APIPromise<MonitorCreateResponse> {
    return this._client.post('/monitors', { body, ...options });
  }

  /**
   * Returns configuration and status for one account monitor.
   *
   * @example
   * ```ts
   * const monitor = await client.monitors.retrieve('id');
   * ```
   */
  retrieve(id: string, options?: RequestOptions): APIPromise<Monitor> {
    return this._client.get(path`/monitors/${id}`, options);
  }

  /**
   * Updates mutable settings for an existing account monitor.
   *
   * @example
   * ```ts
   * const monitor = await client.monitors.update('id', {
   *   eventTypes: ['tweet.new'],
   *   isActive: true,
   *   name: 'Launch watch',
   * });
   * ```
   */
  update(id: string, body: MonitorUpdateParams, options?: RequestOptions): APIPromise<Monitor> {
    return this._client.patch(path`/monitors/${id}`, { body, ...options });
  }

  /**
   * Returns account monitors with their current operating states.
   *
   * @example
   * ```ts
   * const monitors = await client.monitors.list();
   * ```
   */
  list(
    query: MonitorListParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<MonitorListResponse> {
    return this._client.get('/monitors', { query, ...options });
  }

  /**
   * Stops one account monitor, then removes its stored events in bounded batches.
   * Poll statusUrl until the monitor returns 404.
   *
   * @example
   * ```ts
   * const response = await client.monitors.deactivate('id');
   * ```
   */
  deactivate(id: string, options?: RequestOptions): APIPromise<MonitorDeactivateResponse> {
    return this._client.delete(path`/monitors/${id}`, options);
  }

  /**
   * Creates the monitor if it does not exist, or updates it if it does. Send the
   * same call twice & you still have 1 monitor. `created` says which one ran.
   * Creating needs the 40 credits of the first hour, then costs 40 credits an hour. A
   * stopped monitor turns back on & counts as created. Updating is free & replaces
   * the event types. It changes the name only when you send one.
   *
   * @example
   * ```ts
   * const monitor = await client.monitors.upsertByUsername(
   *   'elonmusk',
   *   { eventTypes: ['tweet.new', 'tweet.reply'] },
   * );
   * ```
   */
  upsertByUsername(
    username: string,
    body: MonitorUpsertByUsernameParams,
    options?: RequestOptions,
  ): APIPromise<MonitorUpsertByUsernameResponse> {
    return this._client.put(path`/monitors/username/${username}`, { body, ...options });
  }
}

/**
 * Account monitor that tracks activity for a given X user.
 */
export interface Monitor {
  id: string;

  createdAt: string;

  /**
   * Array of event types to subscribe to.
   */
  eventTypes: Array<Shared.EventType>;

  isActive: boolean;

  /**
   * Next hourly credit charge time for this account monitor.
   */
  nextBillingAt: string;

  username: string;

  xUserId: string;

  /**
   * Customer-set label of the account monitor, when set.
   */
  name?: string;

  /**
   * When Xquik paused this account monitor.
   */
  pausedAt?: string;

  /**
   * Why Xquik paused this account monitor. `insufficient_credits` means the balance
   * could not pay an hour, so add credits & resume. The other 2 mean X stopped
   * showing the account. Absent when the monitor is active or you paused it
   * yourself.
   */
  pausedReason?: 'insufficient_credits' | 'x_account_protected' | 'x_user_not_found';
}

export interface MonitorCreateResponse {
  id: string;

  createdAt: string;

  /**
   * Array of event types to subscribe to.
   */
  eventTypes: Array<Shared.EventType>;

  isActive: boolean;

  /**
   * Next hourly credit charge time. New active monitors are due immediately.
   */
  nextBillingAt: string;

  username: string;

  xUserId: string;
}

export interface MonitorListResponse {
  hasMore: boolean;

  monitors: Array<Monitor>;

  /**
   * Account monitors on this page.
   */
  total: number;

  nextCursor?: string;
}

export interface MonitorDeactivateResponse {
  deletionStatus: 'deleting';

  /**
   * Poll this monitor URL until it returns 404.
   */
  statusUrl: string;

  success: true;
}

/**
 * The account monitor an upsert created or updated.
 */
export interface MonitorUpsertByUsernameResponse extends Monitor {
  /**
   * True when this call created the monitor or turned it back on. False when it
   * updated a running monitor.
   */
  created: boolean;
}

export interface MonitorCreateParams {
  /**
   * Array of event types to subscribe to.
   */
  eventTypes: Array<Shared.EventType>;

  /**
   * X username to monitor, with or without @
   */
  username: string;

  /**
   * Your label for the monitor. Its events carry it as monitorName. Whitespace is
   * normalized.
   */
  name?: string;
}

export interface MonitorUpdateParams {
  /**
   * Array of event types to subscribe to.
   */
  eventTypes?: Array<Shared.EventType>;

  isActive?: boolean;

  /**
   * New label for the account monitor. Send null to remove the label.
   */
  name?: string | null;
}

export interface MonitorListParams {
  /**
   * Previous nextCursor. The after alias also works. Offset pagination is not
   * supported.
   */
  cursor?: string;

  /**
   * Maximum items per page: 1 to 200, default 200. Pass nextCursor as cursor for the
   * next page.
   */
  limit?: number;
}

export interface MonitorUpsertByUsernameParams {
  /**
   * Array of event types to subscribe to.
   */
  eventTypes: Array<Shared.EventType>;

  /**
   * Your label for the monitor. Its events carry it as monitorName. Leave it out to
   * keep the current label, or send null to remove it.
   */
  name?: string | null;
}

Monitors.Keywords = Keywords;
Monitors.Posts = Posts;

export declare namespace Monitors {
  export {
    type Monitor as Monitor,
    type MonitorCreateResponse as MonitorCreateResponse,
    type MonitorListResponse as MonitorListResponse,
    type MonitorDeactivateResponse as MonitorDeactivateResponse,
    type MonitorUpsertByUsernameResponse as MonitorUpsertByUsernameResponse,
    type MonitorCreateParams as MonitorCreateParams,
    type MonitorUpdateParams as MonitorUpdateParams,
    type MonitorListParams as MonitorListParams,
    type MonitorUpsertByUsernameParams as MonitorUpsertByUsernameParams,
  };

  export {
    Keywords as Keywords,
    type KeywordMonitor as KeywordMonitor,
    type KeywordCreateResponse as KeywordCreateResponse,
    type KeywordRetrieveResponse as KeywordRetrieveResponse,
    type KeywordUpdateResponse as KeywordUpdateResponse,
    type KeywordListResponse as KeywordListResponse,
    type KeywordDeactivateResponse as KeywordDeactivateResponse,
    type KeywordCreateParams as KeywordCreateParams,
    type KeywordUpdateParams as KeywordUpdateParams,
    type KeywordListParams as KeywordListParams,
  };

  export {
    Posts as Posts,
    type PostEventType as PostEventType,
    type PostMetricReading as PostMetricReading,
    type PostMetrics as PostMetrics,
    type PostMonitor as PostMonitor,
    type PostMetricPoint as PostMetricPoint,
    type PostMonitorMetricsBucketMetrics as PostMonitorMetricsBucketMetrics,
    type PostMonitorMetricsBucket as PostMonitorMetricsBucket,
    type PostMonitorMetrics as PostMonitorMetrics,
    type MonitorPostMetricChange as MonitorPostMetricChange,
    type MonitorPostEdit as MonitorPostEdit,
    type MonitorPostDeleted as MonitorPostDeleted,
    type PostListResponse as PostListResponse,
    type PostDeleteResponse as PostDeleteResponse,
    type PostCreateParams as PostCreateParams,
    type PostUpdateParams as PostUpdateParams,
    type PostListParams as PostListParams,
    type PostRetrieveMetricsParams as PostRetrieveMetricsParams,
  };
}
