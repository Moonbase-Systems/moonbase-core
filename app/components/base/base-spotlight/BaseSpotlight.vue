<script setup lang="ts">
import { useMediaQuery, useMounted, useWindowSize } from '@vueuse/core';

import { followElementRect } from '../../../utils/element-rect';
import { spotlightClipPath, spotlightHole, type SpotlightRect } from '../../../utils/spotlight';
import { BaseFrameBrackets } from '../base-frame';
import type { BaseSpotlightProps } from '.';
import { spotlightKey } from './context';

const props = withDefaults(defineProps<BaseSpotlightProps>(), {
  target: null,
  mode: 'block',
  dim: true,
});

/** The same as `duration-short`. */
const MOVE_MS = 200;
const FADE = { duration: MOVE_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } as const;

const mounted = useMounted();
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
const { width, height } = useWindowSize({ includeScrollbar: false });
const viewport = computed(() => ({ width: width.value, height: height.value }));

const rootRef = useTemplateRef<HTMLElement>('rootRef');
const rect = shallowRef<SpotlightRect | null>(null);
const moving = ref(false);

const element = computed(() => (mounted.value && props.target instanceof Element ? props.target : null));
const hole = computed(() => {
  if (props.mode === 'off' || !mounted.value) {
    return null;
  }
  const place = element.value ? rect.value : (props.target as SpotlightRect | null);
  return place ? spotlightHole(place, viewport.value) : null;
});

/** The arm of a corner is at most a third of the shorter side. */
const bracketArm = computed(() =>
  hole.value ? Math.floor(Math.min(hole.value.width, hole.value.height) / 3) : undefined,
);

const holeStyle = computed(
  () =>
    hole.value && {
      left: `${hole.value.x}px`,
      top: `${hole.value.y}px`,
      width: `${hole.value.width}px`,
      height: `${hole.value.height}px`,
    },
);

let moveTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  element,
  (next, previous, onCleanup) => {
    if (!next) {
      rect.value = null;
      return;
    }
    // Only a new target is animated. The same target is followed without a delay.
    if (previous && hole.value && !reducedMotion.value) {
      moving.value = true;
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => {
        moving.value = false;
      }, MOVE_MS);
    }
    next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    onCleanup(
      followElementRect(next, (place) => {
        rect.value = place;
      }),
    );
  },
  { immediate: true },
);

/**
 * A modal dialog of the app that is open under the spotlight pulls back the focus that leaves it.
 * It listens on the document, so it must not hear that the focus went to the spotlight.
 */
function onFocusLeavesPage(event: FocusEvent) {
  const root = rootRef.value;
  if (root?.contains(event.relatedTarget as Node | null) && !root.contains(event.target as Node | null)) {
    event.stopPropagation();
  }
}

/** Shortcuts of the app stay off while it is blocked. */
function onKeydown(event: KeyboardEvent) {
  if (props.mode === 'block') {
    event.stopPropagation();
  }
}

watch(rootRef, (root) => {
  // The top layer is above every z-index of the app.
  if (root && typeof root.showPopover === 'function' && !root.matches(':popover-open')) {
    root.showPopover();
  }
  if (root && !reducedMotion.value) {
    root.animate([{ opacity: 0 }, { opacity: 1 }], FADE);
  }
});

/**
 * The app takes the spotlight out as soon as the tour ends, with everything the slot needs.
 * A picture of it fades out in its place and blocks nothing.
 */
function fadeOut() {
  const root = rootRef.value;
  if (!root || reducedMotion.value) {
    return;
  }
  const picture = root.cloneNode(true) as HTMLElement;
  picture.inert = true;
  document.body.append(picture);
  picture.showPopover?.();
  picture.animate([{ opacity: 1 }, { opacity: 0 }], FADE).finished.finally(() => picture.remove());
}

onMounted(() => document.body.addEventListener('focusout', onFocusLeavesPage));
onBeforeUnmount(() => {
  fadeOut();
  document.body.removeEventListener('focusout', onFocusLeavesPage);
  clearTimeout(moveTimer);
});

provide(spotlightKey, {
  hole,
  viewport,
  mode: computed(() => props.mode),
  element,
  moving,
});

const MOVE_CLASS = 'duration-short ease-in-out motion-reduce:transition-none';
</script>

<template>
  <Teleport
    v-if="mounted"
    to="body"
  >
    <!-- aria-live, although it is off: dialogs hide the rest of the page from screen readers, but not live regions. -->
    <div
      ref="rootRef"
      popover="manual"
      aria-live="off"
      class="pointer-events-none fixed inset-0 z-50 m-none size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-none text-on-surface"
      @focusin.stop
      @focusout.stop
      @pointerdown.stop
      @keydown="onKeydown"
    >
      <template v-if="mode !== 'off' && (mode !== 'show' || hole)">
        <div
          aria-hidden="true"
          data-spotlight-dim
          :class="[
            'absolute inset-0',
            mode === 'show' ? 'pointer-events-none' : 'pointer-events-auto',
            dim ? 'bg-surface/70' : 'bg-transparent',
            moving ? `transition-[clip-path] ${MOVE_CLASS}` : 'transition-none',
          ]"
          :style="{ clipPath: spotlightClipPath(hole) }"
          @mousedown.prevent
        />
        <div
          v-if="mode === 'block'"
          aria-hidden="true"
          class="pointer-events-auto absolute inset-0"
          @mousedown.prevent
        />
        <div
          v-if="holeStyle"
          aria-hidden="true"
          data-spotlight-frame
          :class="[
            'pointer-events-none absolute border border-on-surface-dim',
            moving ? `transition-[left,top,width,height] ${MOVE_CLASS}` : 'transition-none',
          ]"
          :style="holeStyle"
        >
          <BaseFrameBrackets
            corners="all"
            :max-arm="bracketArm"
          />
        </div>
      </template>
      <slot />
    </div>
  </Teleport>
</template>
