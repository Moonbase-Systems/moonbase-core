import type { InjectionKey, Ref } from 'vue';

import type { SpotlightRect, SpotlightSize } from '../../../utils/spotlight';
import type { BaseSpotlightMode } from '.';

/** What a card inside `BaseSpotlight` needs to stand beside the hole and to keep the focus. */
export type SpotlightContext = {
  hole: Readonly<Ref<SpotlightRect | null>>;
  viewport: Readonly<Ref<SpotlightSize>>;
  mode: Readonly<Ref<BaseSpotlightMode>>;
  /** `null` also for a target given as a rectangle. */
  element: Readonly<Ref<Element | null>>;
  /** The hole is on its way to another target. */
  moving: Readonly<Ref<boolean>>;
};

export const spotlightKey: InjectionKey<SpotlightContext> = Symbol('spotlight');
