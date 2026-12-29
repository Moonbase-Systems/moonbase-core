<script setup lang="ts">
import { useElementSize, useMediaQuery } from '@vueuse/core';

import { focusableIn, loopStops, nextInFocusLoop, tabbableIn } from '../../../utils/focus-loop';
import { placeSpotlightCard, placeSpotlightFoot } from '../../../utils/spotlight';
import { cn } from '../../../utils/tailwind.utils';
import IconChevronDown from '../../icons/IconChevronDown.vue';
import { BaseFrameBrackets } from '../base-frame';
import { spotlightKey } from '../base-spotlight/context';
import type { BaseTourCardProps } from '.';
import BaseTourCardProgress from './BaseTourCardProgress.vue';
import BaseTourCardSteps from './BaseTourCardSteps.vue';

const props = withDefaults(defineProps<BaseTourCardProps>(), {
  stepId: undefined,
  title: undefined,
  body: undefined,
  state: 'info',
  statusText: undefined,
  progress: undefined,
  steps: undefined,
  external: false,
  primaryLabel: undefined,
  secondaryLabel: undefined,
  secondaryDisabled: false,
  dismissLabel: undefined,
  announcement: undefined,
  side: 'auto',
  topInset: 0,
  class: undefined,
});

const emit = defineEmits<{
  primary: [];
  secondary: [];
  /** The dismiss button, or Escape while the list of steps is closed. */
  dismiss: [];
}>();

/** The same as `duration-short` and `ease-in-out`. The card waits until the hole stands. */
const APPEAR = { duration: 200, delay: 200, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' } as const;
/** What opens together with a step, for example a dialog, may take the focus only after this time. */
const CLAIM_MS = 400;

/** Without a spotlight the card stands in the layout of the page, as a message. */
const spotlight = inject(spotlightKey, null);
const mode = computed(() => spotlight?.mode.value ?? null);
/** Only a card of a spotlight that blocks the page. Otherwise the app keeps the focus, and the text is announced. */
const isDialog = computed(() => mode.value === 'block' || mode.value === 'interact');
/** A click on the text of a card that blocks nothing must not bring the focus, and with it Escape, to the card. */
const textTabindex = computed(() => (spotlight && !isDialog.value ? undefined : -1));

const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
const uid = useId();
const titleId = `${uid}-title`;
const bodyId = `${uid}-body`;
const listId = `${uid}-list`;
const statusId = `${uid}-status`;

const cardRef = useTemplateRef<HTMLElement>('cardRef');
const titleRef = useTemplateRef<HTMLElement>('titleRef');
const toggleRef = useTemplateRef<HTMLButtonElement>('toggleRef');
const { width, height } = useElementSize(cardRef, undefined, { box: 'border-box' });

const listOpen = ref(false);
const announced = ref('');

const hasList = computed(() => Boolean(props.steps?.length && props.progress) && !props.external);
const hasFooter = computed(() => Boolean(props.primaryLabel || props.secondaryLabel || props.dismissLabel));
const primaryDisabled = computed(() => props.state === 'waiting');
const showStatus = computed(() => props.state !== 'info' && Boolean(props.statusText));
const showBody = computed(() => Boolean(props.body) && props.state !== 'unavailable');
const unavailable = computed(
  () =>
    props.steps?.flatMap((step, index) => (step.available === false ? [index + 1] : [])) ??
    (props.state === 'unavailable' && props.progress ? [props.progress.n] : []),
);

const placement = computed(() => {
  if (!spotlight) {
    return null;
  }
  const card = { width: width.value, height: height.value };
  const viewport = spotlight.viewport.value;
  // A card that blocks nothing and has nothing to point at stays out of the way.
  return mode.value === 'off' || (mode.value === 'show' && !spotlight.hole.value)
    ? placeSpotlightFoot(card, viewport)
    : placeSpotlightCard({
        hole: spotlight.hole.value,
        card,
        viewport,
        side: props.side,
        topInset: props.topInset,
      });
});

const place = computed(() => placement.value && { left: `${placement.value.x}px`, top: `${placement.value.y}px` });
const connector = computed(() => {
  const line = spotlight?.moving.value ? null : placement.value?.connector;
  return line && { left: `${line.x}px`, top: `${line.y}px`, width: `${line.width}px`, height: `${line.height}px` };
});

const FOCUS_CLASS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container';
const BUTTON_CLASS = cn(
  'h-control shrink-0 whitespace-nowrap font-sans text-body-md font-normal transition-colors duration-short disabled:cursor-not-allowed disabled:text-on-surface-dim',
  FOCUS_CLASS,
);

// ---------- Focus

let returnTo: HTMLElement | null = null;
let claimedUntil = 0;

const holdsFocus = () => cardRef.value?.contains(document.activeElement) ?? false;

function takeFocus() {
  const active = document.activeElement;
  if (!holdsFocus() && active instanceof HTMLElement && active !== document.body && !returnTo?.isConnected) {
    returnTo = active;
  }
  (titleRef.value ?? cardRef.value)?.focus({ preventScroll: true });
}

/** The spotlight stops this event for the card itself, so it is always about another part of the page. */
function onFocusIn(event: FocusEvent) {
  const claimed = performance.now() < claimedUntil;
  if (mode.value === 'block' || (mode.value === 'interact' && claimed)) {
    if (event.target instanceof HTMLElement && !returnTo?.isConnected) {
      returnTo = event.target;
    }
    takeFocus();
  }
}

/** In a spotlight that blocks nothing the user comes to the card, so the focus goes back where they were. */
function onFocusEnter(event: FocusEvent) {
  const from = event.relatedTarget;
  if (spotlight && !isDialog.value && from instanceof HTMLElement && !cardRef.value?.contains(from)) {
    returnTo = from;
  }
}

const isBefore = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

function activeIn(part: Element | null): HTMLElement | null {
  const active = document.activeElement;
  return active instanceof HTMLElement && part?.contains(active) ? active : null;
}

/** From now on the user decides where the focus is. */
function releaseClaim() {
  claimedUntil = 0;
}

function onTab(event: KeyboardEvent) {
  releaseClaim();
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  if (mode.value !== 'block' && mode.value !== 'interact') {
    return;
  }
  const card = cardRef.value;
  const parts = [loopStops(tabbableIn(card), activeIn(card), isBefore)];
  if (mode.value === 'interact' && spotlight) {
    const target = spotlight.element.value;
    parts.push(loopStops(tabbableIn(target), activeIn(target), isBefore, focusableIn(target)));
  }
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const next = nextInFocusLoop(parts, active, event.shiftKey);
  if (next || parts.every((part) => part.length === 0)) {
    event.preventDefault();
    event.stopPropagation();
    next?.focus();
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (listOpen.value) {
      listOpen.value = false;
      toggleRef.value?.focus({ preventScroll: true });
    } else {
      emit('dismiss');
    }
    return;
  }
  const plain = !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
  if (!plain || !props.progress) {
    return;
  }
  if (event.key === 'ArrowRight' && props.primaryLabel && !primaryDisabled.value) {
    event.preventDefault();
    event.stopPropagation();
    emit('primary');
  } else if (event.key === 'ArrowLeft' && props.secondaryLabel && !props.secondaryDisabled) {
    event.preventDefault();
    event.stopPropagation();
    emit('secondary');
  }
}

// ---------- A new step

function openStep() {
  listOpen.value = false;
  announced.value = '';
  if (spotlight && !reducedMotion.value) {
    cardRef.value?.animate([{ opacity: 0 }, { opacity: 1 }], APPEAR);
  }
  if (isDialog.value) {
    claimedUntil = performance.now() + CLAIM_MS;
  }
  void nextTick(() => {
    // After the empty text, so that the same words are read again too.
    announced.value =
      props.announcement ?? (isDialog.value ? '' : [props.label, props.title, props.body].filter(Boolean).join('. '));
    if (isDialog.value) {
      takeFocus();
    }
  });
}

watch(() => props.stepId ?? props.title, openStep, { flush: 'post' });

watch(
  mode,
  (next) => {
    if (next === 'block' && !holdsFocus()) {
      takeFocus();
    }
  },
  { flush: 'post' },
);

onMounted(() => {
  openStep();
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('keydown', onTab, { capture: true });
  document.addEventListener('pointerdown', releaseClaim, { capture: true });
});

onBeforeUnmount(() => {
  document.removeEventListener('focusin', onFocusIn);
  document.removeEventListener('keydown', onTab, { capture: true });
  document.removeEventListener('pointerdown', releaseClaim, { capture: true });
  const free = holdsFocus() || (isDialog.value && document.activeElement === document.body);
  if (free && returnTo?.isConnected) {
    returnTo.focus({ preventScroll: true });
  }
});
</script>

<template>
  <span
    v-if="connector"
    aria-hidden="true"
    data-tour-card-connector
    class="pointer-events-none absolute bg-accent"
    :style="connector"
  />
  <section
    ref="cardRef"
    :role="isDialog ? 'dialog' : 'group'"
    :aria-modal="mode === 'block' ? true : undefined"
    :aria-labelledby="title ? titleId : undefined"
    :aria-label="title ? undefined : label"
    :tabindex="textTabindex"
    :data-side="placement?.side"
    :class="
      cn(
        'flex w-[36rem] flex-col border border-on-surface-dim bg-surface-container font-sans text-on-surface outline-none',
        spotlight
          ? 'pointer-events-auto absolute max-h-[calc(100dvh-3.2rem)] max-w-[calc(100vw-3.2rem)]'
          : 'relative max-w-full',
        spotlight?.moving.value
          ? 'transition-[left,top] duration-short ease-in-out motion-reduce:transition-none'
          : 'transition-none',
        props.class,
      )
    "
    :style="place ?? undefined"
    @focusin="onFocusEnter"
    @keydown="onKeydown"
  >
    <BaseFrameBrackets corners="all" />

    <p
      class="sr-only"
      role="status"
    >
      {{ announced }}
    </p>

    <div class="flex shrink-0 flex-col gap-xxx-sm px-md pt-md">
      <button
        v-if="hasList"
        ref="toggleRef"
        type="button"
        :aria-expanded="listOpen"
        :aria-controls="listOpen ? listId : undefined"
        :class="
          cn(
            'flex w-full items-center gap-tiny text-left font-mono text-label uppercase text-on-surface-dim transition-colors duration-short hover:text-accent',
            FOCUS_CLASS,
          )
        "
        @click="listOpen = !listOpen"
      >
        {{ label }}
        <IconChevronDown
          :class="[
            'transition-transform duration-short motion-reduce:transition-none',
            listOpen ? 'rotate-180' : 'rotate-0',
          ]"
        />
      </button>
      <p
        v-else-if="external"
        :class="['flex items-center gap-xxx-sm text-body-sm', title ? 'text-on-surface-dim' : 'text-on-surface']"
      >
        <span
          aria-hidden="true"
          class="size-xxx-sm shrink-0 rounded-full bg-accent"
        />
        {{ label }}
      </p>
      <p
        v-else
        class="font-mono text-label uppercase text-on-surface-dim"
      >
        {{ label }}
      </p>
      <BaseTourCardProgress
        v-if="progress"
        :n="progress.n"
        :total="progress.total"
        :unavailable="unavailable"
      />
    </div>

    <BaseTourCardSteps
      v-if="hasList && listOpen && steps && progress"
      :id="listId"
      :steps="steps"
      :current="progress.n"
      :card="cardRef"
    />

    <!-- Hidden, not removed, under the list: the title still names the dialog. -->
    <div
      v-show="!listOpen"
      class="flex min-h-0 flex-col overflow-y-auto px-md"
    >
      <h2
        v-if="title"
        :id="titleId"
        ref="titleRef"
        :tabindex="textTabindex"
        :aria-describedby="showBody ? bodyId : undefined"
        :class="cn('mt-md max-w-full self-start text-title font-light text-on-surface', FOCUS_CLASS)"
      >
        {{ title }}
      </h2>
      <p
        v-if="showBody"
        :id="bodyId"
        class="mt-xxx-sm text-body-sm text-on-surface"
      >
        {{ body }}
      </p>
      <div
        :id="statusId"
        role="status"
        :class="[
          'flex items-start gap-xxx-sm text-body-sm',
          showStatus ? 'mt-md' : '',
          state === 'done' ? 'text-accent' : 'text-on-surface-dim',
        ]"
      >
        <template v-if="showStatus">
          <span
            v-if="state === 'waiting'"
            aria-hidden="true"
            class="mt-xxxx-sm size-xxx-sm shrink-0 rounded-full border border-accent"
          />
          <Icon
            v-else
            :name="state === 'done' ? 'mdi:check' : 'mdi:lock'"
            class="mt-x-tiny size-md shrink-0"
            aria-hidden="true"
          />
          {{ statusText }}
        </template>
      </div>
    </div>

    <div
      v-if="hasFooter"
      data-tour-card-footer
      class="mx-md mb-md mt-md flex shrink-0 items-center gap-xx-lg border-t border-line pt-x-sm"
    >
      <button
        v-if="primaryLabel"
        type="button"
        :disabled="primaryDisabled"
        :aria-describedby="primaryDisabled && showStatus ? statusId : undefined"
        :class="cn(BUTTON_CLASS, 'text-accent hover:text-accent-dim')"
        @click="emit('primary')"
      >
        {{ primaryLabel }}
      </button>
      <button
        v-if="secondaryLabel"
        type="button"
        :disabled="secondaryDisabled"
        :class="cn(BUTTON_CLASS, 'text-on-surface hover:text-accent')"
        @click="emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
      <button
        v-if="dismissLabel"
        type="button"
        :class="cn(BUTTON_CLASS, 'ml-auto text-on-surface-dim hover:text-accent')"
        @click="emit('dismiss')"
      >
        {{ dismissLabel }}
      </button>
    </div>
    <div
      v-else
      class="h-md shrink-0"
    />
  </section>
</template>
