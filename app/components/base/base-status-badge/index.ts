import type { ClassValue } from 'clsx';

export type BaseStatusBadgeState = 'idle' | 'live' | 'paused' | 'warning' | 'error' | 'offline' | 'ok' | 'info';

export interface BaseStatusBadgeProps {
  state?: BaseStatusBadgeState;
  /**
   * The word is required: color never carries the state alone. A label wider than the parent ends with an ellipsis and
   * the whole text is in a tooltip. In a flex row where the badge should give way, add the class `min-w-0`.
   */
  label: string;
  /** Announces changes politely (aria-live). */
  live?: boolean;
  class?: ClassValue;
}

export { default as BaseStatusBadge } from './BaseStatusBadge.vue';
