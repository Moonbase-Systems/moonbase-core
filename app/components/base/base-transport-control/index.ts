import type { ClassValue } from 'clsx';
import type { ButtonHTMLAttributes } from 'vue';

export type BaseTransportState = 'idle' | 'live' | 'paused';
export type BaseTransportMode = 'stream' | 'record';

export interface BaseTransportControlLabels {
  /** Accessible name of the whole control group. */
  group: string;
  /** Status word for the current state. */
  status: string;
  pause: string;
  resume: string;
  stop: string;
  /** Starts an RTMP session via Bridge. */
  stream: string;
  /** Starts a local recording in the browser (no Bridge). */
  record: string;
}

/** Extra attributes of one button. The control keeps its own type, look and disabled state. */
export type BaseTransportButtonAttrs = Omit<ButtonHTMLAttributes, 'type' | 'class' | 'style' | 'disabled'> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

export interface BaseTransportControlProps {
  state?: BaseTransportState;
  /** Elapsed time as `HH:MM:SS`. */
  time?: string;
  /** Disables pause / resume / stop. */
  disabled?: boolean;
  /**
   * Shows Pause while live. `false` for a stream: pausing would end the broadcast for viewers.
   * Resume still shows in the paused state, where it retries.
   */
  pausable?: boolean;
  /** Disables Stream — typically when Bridge is offline. */
  streamDisabled?: boolean;
  /** Disables Record. Local recording does not need Bridge. */
  recordDisabled?: boolean;
  /** Attributes of the Stream button, for example `{ 'data-testid': 'stream' }`. */
  streamAttrs?: BaseTransportButtonAttrs;
  /** Attributes of the Record button. */
  recordAttrs?: BaseTransportButtonAttrs;
  labels: BaseTransportControlLabels;
  class?: ClassValue;
}

export { default as BaseTransportControl } from './BaseTransportControl.vue';
