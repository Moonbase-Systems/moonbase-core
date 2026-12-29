import type { SpotlightRect } from '../../../utils/spotlight';

/**
 * - `block`: the whole window is dimmed and blocked, also the hole.
 * - `interact`: the hole lets clicks through to the target, the rest is blocked.
 * - `off`: nothing is dimmed or blocked, only the content of the slot is on top.
 *
 * Keys pressed on the card reach the shortcuts of the app in `interact` and `off`, except Escape and the arrows the
 * card uses: a step may ask for a shortcut. In `block` no key reaches them.
 */
export type BaseSpotlightMode = 'block' | 'interact' | 'off';

export interface BaseSpotlightProps {
  /** The element to show, or its place in the window. `null` dims the whole window. */
  target?: Element | SpotlightRect | null;
  mode?: BaseSpotlightMode;
}

export { default as BaseSpotlight } from './BaseSpotlight.vue';
