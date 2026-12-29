import type { SpotlightRect } from '../../../utils/spotlight';

/**
 * - `block`: the whole window is dimmed and blocked, also the hole.
 * - `interact`: the hole lets clicks through to the target, the rest is blocked.
 * - `show`: the hole and the card show the target, but clicks and keys reach the app everywhere and the card does not
 *   take the focus. For a step that another device leads. Without a target it looks like `off`.
 * - `off`: nothing is dimmed or blocked, only the content of the slot is on top.
 *
 * Keys pressed on the card reach the shortcuts of the app in `interact`, `show` and `off`, except Escape and
 * the arrows the card uses: a step may ask for a shortcut. In `block` no key reaches them.
 */
export type BaseSpotlightMode = 'block' | 'interact' | 'show' | 'off';

export interface BaseSpotlightProps {
  /** The element to show, or its place in the window. `null` dims the whole window. */
  target?: Element | SpotlightRect | null;
  mode?: BaseSpotlightMode;
  /** `false` leaves only the frame around the target. What is blocked depends on `mode` alone. */
  dim?: boolean;
}

export { default as BaseSpotlight } from './BaseSpotlight.vue';
