import type { ClassValue } from 'clsx';

import type { SpotlightSide } from '../../../utils/spotlight';

/**
 * - `info`: nothing to do in this step.
 * - `waiting`: the step waits for an action; the primary button is off.
 * - `done`: the action is done.
 * - `unavailable`: the step cannot be done now; `statusText` says why and replaces the body.
 */
export type BaseTourCardState = 'info' | 'waiting' | 'done' | 'unavailable';

export interface BaseTourCardStep {
  id: string | number;
  title: string;
  /** Without a value the step is available. */
  available?: boolean;
  /** Why the step is not available. */
  reason?: string;
}

export interface BaseTourCardProps {
  /**
   * A new value is a new step: the card appears again and, where the spotlight blocks the page, takes the focus.
   * Without it the title counts.
   */
  stepId?: string | number;
  /** For example “Step 3 of 9”. */
  label: string;
  title?: string;
  body?: string;
  state?: BaseTourCardState;
  /** Text of the state. Not shown in `info`. */
  statusText?: string;
  /** Place in the tour, from 1. Without it the card is a plain message. */
  progress?: { n: number; total: number };
  /** Makes the label a button that opens the list of steps. */
  steps?: readonly BaseTourCardStep[];
  /** Another device leads the tour: the label is a plain sentence with a dot. */
  external?: boolean;
  /** A button without a label is not shown. Without all three there is no footer. */
  primaryLabel?: string;
  secondaryLabel?: string;
  secondaryDisabled?: boolean;
  dismissLabel?: string;
  /** Read by a screen reader when the step changes. */
  announcement?: string;
  /** Side of the hole to try first. */
  side?: SpotlightSide | 'auto';
  /** Height in pixels of a bar at the top of the window that a card at the side must not cover. */
  topInset?: number;
  /** Without a hole the card stands at the bottom of the window, not in the middle. */
  foot?: boolean;
  class?: ClassValue;
}

export { default as BaseTourCard } from './BaseTourCard.vue';
