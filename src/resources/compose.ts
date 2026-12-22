// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

import { APIResource } from '../core/resource';
import type { APIPromise } from '../core/api-promise';
import type { RequestOptions } from '../internal/request-options';

/**
 * AI tweet composition, drafts, writing styles, and radar
 */
export class Compose extends APIResource {
  /**
   * Uses xai-org/x-algorithm facts to compose and refine text. The score step checks
   * text. It never predicts reach or engagement. Use reply or quote with targetText
   * or a saved tweetId. Compose checks your gallery & monitor events first and never
   * fetches from X. Use humanize to rewrite a draft. Use thread for 2 to 7 posts or
   * hooks for 3 to 5 openings. Set generate to true on compose or refine to request
   * drafts. Otherwise they return free guidance. Each post must pass the voice
   * check. It must also score at least 55 of 100 on all 3 detectors & combined.
   * Compose, generate & refine drop failing drafts and return the rest. Reply,
   * quote, humanize, thread and hooks return every post or none. A request costs 1
   * credit if you receive any drafts. If no draft passes or the service fails,
   * drafts is empty & free.
   *
   * @example
   * ```ts
   * const compose = await client.compose.create({
   *   step: 'compose',
   *   topic: 'PostgreSQL query planning',
   *   goal: 'engagement',
   *   styleUsername: 'example_user',
   * });
   * ```
   */
  create(body: ComposeCreateParams, options?: RequestOptions): APIPromise<ComposeCreateResponse> {
    return this._client.post('/compose', { body, ...options });
  }
}

/**
 * Generation returns generated, drafts and creditsCharged. Each draft has text,
 * rank, humanScore and a passing voiceGate verdict with no violations. Combined
 * humanScore & all 3 model scores must reach 55 of 100. The request costs 1 credit
 * if you receive any drafts. If the detector fails or no draft qualifies,
 * generated is false. Drafts stays empty and you pay nothing.
 */
export type ComposeCreateResponse =
  | ComposeCreateResponse.ComposePrepareResult
  | ComposeCreateResponse.ComposeRefineResult
  | ComposeCreateResponse.ComposeScoreResult
  | ComposeCreateResponse.ComposeWritingResult
  | ComposeCreateResponse.ComposeGenerationResult;

export declare namespace ComposeCreateResponse {
  /**
   * Rules, questions, and research guidance for drafting a post.
   */
  export interface ComposePrepareResult {
    /**
     * Facts derived only from xai-org/x-algorithm.
     */
    contentRules: Array<ComposePrepareResult.ContentRule>;

    /**
     * Source ranking signals. Repository defaults may vary in production.
     */
    engagementMultipliers: Array<ComposePrepareResult.EngagementMultiplier>;

    /**
     * Publication limit for timing and decay claims.
     */
    engagementVelocity: string;

    followUpQuestions: Array<string>;

    /**
     * X post intent seeded with the topic.
     */
    intentUrl: string;

    nextStep: string;

    /**
     * Deprecated compatibility field. Always empty.
     *
     * @deprecated
     */
    radarRecommendations: Array<ComposePrepareResult.RadarRecommendation>;

    /**
     * Source signals with production values withheld as null.
     */
    scorerWeights: Array<ComposePrepareResult.ScorerWeight>;

    /**
     * Signal source and evidence limits.
     */
    source: string;

    /**
     * Negative engagement predictions in the public model.
     */
    topPenalties: Array<string>;

    /**
     * Style analyses saved to the account.
     */
    savedStyles?: Array<ComposePrepareResult.SavedStyle>;

    /**
     * Next action when no cached style is available.
     */
    styleNote?: string;

    /**
     * Cached examples for the requested style username.
     */
    styleTweets?: Array<string>;
  }

  export namespace ComposePrepareResult {
    /**
     * One source-backed ranking fact returned during preparation.
     */
    export interface ContentRule {
      rule: string;
    }

    /**
     * One ranking signal and its source-value limit.
     */
    export interface EngagementMultiplier {
      /**
       * Human-readable published signal name.
       */
      action: string;

      multiplier: 'Source default. Production value can vary.' | 'Source default; production value can vary';
    }

    /**
     * Deprecated compatibility schema. The response array is empty.
     */
    export interface RadarRecommendation {
      /**
       * Radar endpoint for this source.
       */
      endpoint: string;

      /**
       * Source-specific drafting guidance.
       */
      guidance: string;

      source: 'reddit' | 'github' | 'trustmrr' | 'hacker_news' | 'google_trends' | 'wikipedia' | 'polymarket';

      /**
       * Current-topic research this source supports.
       */
      useFor: string;
    }

    /**
     * One source ranking signal without a production claim.
     */
    export interface ScorerWeight {
      /**
       * Signal direction and production limit.
       */
      context: string;

      /**
       * Signal name from X's public ranking repository.
       */
      signal: string;

      /**
       * Null prevents source defaults becoming production claims.
       */
      weight: null;
    }

    /**
     * A saved username style and analyzed post count.
     */
    export interface SavedStyle {
      /**
       * Whole number from 0.
       */
      tweetCount: number;

      username: string;
    }
  }

  /**
   * Source-backed guidance for refining a post.
   */
  export interface ComposeRefineResult {
    /**
     * Request context and xai-org/x-algorithm guidance.
     */
    compositionGuidance: Array<string>;

    /**
     * @deprecated
     */
    examplePatterns: Array<ComposeRefineResult.ExamplePattern>;

    /**
     * X post intent generated for the refined topic.
     */
    intentUrl: string;

    nextStep: string;
  }

  export namespace ComposeRefineResult {
    /**
     * Deprecated example-pattern schema. The response array is empty.
     */
    export interface ExamplePattern {
      description: string;

      pattern: string;
    }
  }

  /**
   * Posting validation without a fabricated ranking score.
   */
  export interface ComposeScoreResult {
    /**
     * Deterministic input validation. Not a reach prediction.
     */
    checklist: Array<ComposeScoreResult.Checklist>;

    nextStep: string;

    passed: boolean;

    passedCount: number;

    topSuggestion: string;

    totalChecks: 1;

    /**
     * Present only when every check passes.
     */
    intentUrl?: string;
  }

  export namespace ComposeScoreResult {
    /**
     * One deterministic draft check.
     */
    export interface Checklist {
      factor: string;

      passed: boolean;

      /**
       * Present only when the check fails.
       */
      suggestion?: string;
    }
  }

  /**
   * Drafts and credit cost for the requested writing step.
   */
  export interface ComposeWritingResult {
    creditsCharged: number;

    /**
     * Verified posts in reading order. An empty list costs nothing.
     */
    drafts: Array<ComposeVerifiedDraft>;

    generated: boolean;

    step: 'reply' | 'quote' | 'humanize' | 'thread' | 'hooks';

    /**
     * Scores before the rewrite, for the humanize step.
     */
    before?: ComposeOriginalScores;

    fallbackReason?:
      | 'unconfigured'
      | 'inference_unavailable'
      | 'detector_unavailable'
      | 'voice_gate_unavailable'
      | 'all_candidates_rejected';
  }

  /**
   * Verified compose, generate or refine drafts with ranking details. Drafts that
   * fail a check are left out. The request costs 1 credit if you receive any drafts.
   * If every draft fails, drafts is empty and you pay nothing.
   */
  export interface ComposeGenerationResult {
    creditsCharged: number;

    drafts: Array<ComposeVerifiedDraft>;

    generated: boolean;

    nextStep: string;

    fallbackReason?: string;
  }

  /**
   * A draft that passed the voice check and all three detectors.
   */
  export interface ComposeVerifiedDraft {
    /**
     * Each detector gives a score out of 100.
     */
    detectorScores: ComposeDetectorScores;

    /**
     * Combined score for the verified draft, from 55 to 100.
     */
    humanScore: number;

    text: string;

    voiceGate: ComposeVerifiedDraft.VoiceGate;
  }

  export namespace ComposeVerifiedDraft {
    export interface VoiceGate {
      passed: true;

      score: number;
    }
  }

  /**
   * Scores before the rewrite, for the humanize step.
   */
  export interface ComposeOriginalScores {
    /**
     * Each detector gives a score out of 100.
     */
    detectorScores: ComposeDetectorScores;

    /**
     * Combined detector score out of 100.
     */
    humanScore: number;
  }

  /**
   * Each detector gives a score out of 100.
   */
  export interface ComposeDetectorScores {
    deberta: number;

    modernbert: number;

    roberta: number;
  }
}

/**
 * Plan a post or generate drafts from a topic.
 */
export type ComposeCreateParams =
  | ComposeCreateParams.ComposePrepareRequest
  | ComposeCreateParams.ComposeRefineRequest
  | ComposeCreateParams.ComposeScoreRequest
  | ComposeCreateParams.ComposeTargetTextRequest
  | ComposeCreateParams.ComposeTargetIdRequest
  | ComposeCreateParams.ComposeHumanizeRequest
  | ComposeCreateParams.ComposeThreadRequest
  | ComposeCreateParams.ComposeHooksRequest;

export declare namespace ComposeCreateParams {
  /**
   * Plan a post or generate drafts from a topic.
   */
  export interface ComposePrepareRequest {
    /**
     * Use compose for guidance or generate to always request drafts.
     */
    step: 'compose' | 'generate';

    /**
     * Subject for the post.
     */
    topic: string;

    /**
     * Maximum number of drafts to return. You may receive fewer, since drafts that
     * fail a check are left out.
     */
    candidateCount?: number;

    /**
     * Set to true with compose to request drafts. The generate step always requests
     * drafts. Costs 1 credit if any draft passes, or 0 if all fail.
     */
    generate?: boolean;

    /**
     * User goal used for 1 follow-up question.
     */
    goal?: 'engagement' | 'followers' | 'authority' | 'conversation';

    /**
     * Username from a style analysis saved to this account.
     */
    styleUsername?: string;

    [k: string]: unknown;
  }

  /**
   * Inputs for refining a post plan.
   */
  export interface ComposeRefineRequest {
    /**
     * User goal interpreted against published ranking signals.
     */
    goal: 'engagement' | 'followers' | 'authority' | 'conversation';

    step: 'refine';

    /**
     * Requested writing tone.
     */
    tone: string;

    /**
     * Subject to refine into a post.
     */
    topic: string;

    /**
     * Audience, constraints, sources, or other writing context.
     */
    additionalContext?: string;

    /**
     * Specific action the draft should request.
     */
    callToAction?: string;

    /**
     * Maximum number of drafts to return when you generate a revision. You receive
     * only the drafts that pass every check.
     */
    candidateCount?: number;

    /**
     * Set to true to generate drafts from the revised plan. Leave it false for free
     * guidance.
     */
    generate?: boolean;

    /**
     * Planned media type.
     */
    mediaType?: 'photo' | 'video' | 'none';

    [k: string]: unknown;
  }

  /**
   * Inputs for checking a post draft.
   */
  export interface ComposeScoreRequest {
    /**
     * Full post text. The endpoint never assigns a ranking score.
     */
    draft: string;

    step: 'score';

    /**
     * @deprecated Ignored. Remove this field.
     */
    hasLink?: boolean;

    /**
     * @deprecated Ignored. Remove this field.
     */
    hasMedia?: boolean;

    [k: string]: unknown;
  }

  /**
   * Draft a reply or quote from the text of a post.
   */
  export interface ComposeTargetTextRequest {
    step: 'reply' | 'quote';

    /**
     * Text of the post to answer or quote. Omit tweetId.
     */
    targetText: string;

    /**
     * Add facts or a language note like "Write in Spanish". By default, the reply or
     * quote uses the post's language.
     */
    additionalContext?: string;

    /**
     * Writing style saved to your account.
     */
    styleUsername?: string;

    /**
     * Requested tone.
     */
    tone?: string;
  }

  /**
   * Reply to or quote a post from your gallery or monitor events.
   */
  export interface ComposeTargetIdRequest {
    step: 'reply' | 'quote';

    /**
     * ID of a post in your gallery or monitor events. Omit targetText. For other
     * posts, send only the text in targetText.
     */
    tweetId: string;

    /**
     * Add context or a language note like "Write in Spanish". By default, the reply or
     * quote uses the saved post's language.
     */
    additionalContext?: string;

    /**
     * Username whose saved style guides your response.
     */
    styleUsername?: string;

    /**
     * How the reply or quote should sound.
     */
    tone?: string;
  }

  /**
   * Rewrite a draft and compare its scores before and after.
   */
  export interface ComposeHumanizeRequest {
    /**
     * Draft to rewrite without changing its facts.
     */
    draft: string;

    step: 'humanize';

    /**
     * List details to keep or add a note like "Write in Spanish". By default, the
     * rewrite keeps the original draft's language.
     */
    additionalContext?: string;

    /**
     * Username whose saved style guides the rewrite.
     */
    styleUsername?: string;

    /**
     * Tone to use for the revised draft.
     */
    tone?: string;
  }

  /**
   * Turn a topic into a sequence of connected posts.
   */
  export interface ComposeThreadRequest {
    step: 'thread';

    /**
     * Subject and facts for an ordered thread.
     */
    topic: string;

    /**
     * Add facts or a language note like "Write in Spanish". By default, every post
     * uses the topic's language.
     */
    additionalContext?: string;

    /**
     * Number of posts in the thread. The default is 3.
     */
    count?: number;

    /**
     * Username whose saved style applies to the whole thread.
     */
    styleUsername?: string;

    /**
     * Tone to maintain across the posts.
     */
    tone?: string;
  }

  /**
   * Write several opening lines for the same topic.
   */
  export interface ComposeHooksRequest {
    step: 'hooks';

    /**
     * Topic, trend or post for distinct openings.
     */
    topic: string;

    /**
     * Add angles or a language note like "Write in Spanish". By default, every opening
     * uses the topic's language.
     */
    additionalContext?: string;

    /**
     * Number of distinct openings. The default is 3.
     */
    count?: number;

    /**
     * Username whose saved style guides each opening.
     */
    styleUsername?: string;

    /**
     * Tone for the opening lines.
     */
    tone?: string;
  }
}

export declare namespace Compose {
  export {
    type ComposeCreateResponse as ComposeCreateResponse,
    type ComposeCreateParams as ComposeCreateParams,
  };
}
