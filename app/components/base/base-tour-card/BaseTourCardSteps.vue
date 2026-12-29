<script setup lang="ts">
import type { BaseTourCardStep } from '.';

const props = defineProps<{
  id: string;
  steps: readonly BaseTourCardStep[];
  /** From 1. */
  current: number;
  /** The card the hint stands next to. */
  card: HTMLElement | null;
}>();

/** Space between the hint and the card, and between the hint and the edge of the window. */
const HINT_GAP = 8;

const hintRef = useTemplateRef<HTMLElement>('hintRef');
const hint = shallowRef<{ text: string; row: HTMLElement } | null>(null);
const hintStyle = ref<Record<string, string>>({});

async function showHint(event: Event, text: string | undefined) {
  const row = event.currentTarget;
  if (!text || !(row instanceof HTMLElement)) {
    return;
  }
  hint.value = { text, row };
  await nextTick();
  const box = hintRef.value?.getBoundingClientRect();
  const card = props.card?.getBoundingClientRect();
  if (!box || !card) {
    return;
  }
  const place = row.getBoundingClientRect();
  const beside = place.top + (place.height - box.height) / 2;
  const left = card.left - HINT_GAP - box.width;
  const right = card.right + HINT_GAP;
  if (left >= HINT_GAP) {
    hintStyle.value = { left: `${left}px`, top: `${beside}px` };
  } else if (right + box.width <= window.innerWidth - HINT_GAP) {
    hintStyle.value = { left: `${right}px`, top: `${beside}px` };
  } else {
    // No room at either side: under the row.
    hintStyle.value = { left: `${place.left}px`, top: `${place.bottom}px` };
  }
}

function hideHint(event: Event) {
  // The pointer leaves a row that still has the focus: its hint stays.
  if (event.type === 'pointerleave' && document.activeElement === event.currentTarget) {
    return;
  }
  hint.value = null;
}
</script>

<template>
  <ol
    :id="id"
    class="mt-x-sm flex min-h-0 flex-col overflow-y-auto px-md"
  >
    <li
      v-for="(step, index) in steps"
      :key="step.id"
      :aria-current="index + 1 === current ? 'step' : undefined"
      class="shrink-0"
    >
      <component
        :is="step.available === false ? 'button' : 'div'"
        :type="step.available === false ? 'button' : undefined"
        :aria-disabled="step.available === false ? true : undefined"
        :aria-describedby="step.available === false && step.reason ? `${id}-reason-${index}` : undefined"
        :class="[
          'flex h-row w-full items-center gap-x-sm px-xxx-sm text-left text-body-sm',
          index + 1 === current ? 'bg-surface-container-high' : '',
          step.available === false
            ? 'cursor-default text-on-surface-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent'
            : index + 1 === current
              ? 'text-accent'
              : 'text-on-surface',
        ]"
        v-on="
          step.available === false
            ? {
                pointerenter: (event: Event) => showHint(event, step.reason),
                pointerleave: hideHint,
                focus: (event: Event) => showHint(event, step.reason),
                click: (event: Event) => showHint(event, step.reason),
                blur: hideHint,
              }
            : {}
        "
      >
        <span
          :class="[
            'w-x-lg shrink-0 text-right font-mono text-body-x-sm tabular-nums',
            index + 1 === current && step.available !== false ? 'text-accent' : 'text-on-surface-dim',
          ]"
        >
          {{ index + 1 }}
        </span>
        <span class="min-w-0 flex-1 truncate">{{ step.title }}</span>
        <Icon
          v-if="step.available === false"
          name="mdi:lock"
          class="size-md shrink-0"
          aria-hidden="true"
        />
        <Icon
          v-else-if="index + 1 < current"
          name="mdi:check"
          class="size-md shrink-0 text-on-surface-dim"
          aria-hidden="true"
        />
      </component>
      <span
        v-if="step.available === false && step.reason"
        :id="`${id}-reason-${index}`"
        hidden
      >
        {{ step.reason }}
      </span>
    </li>
  </ol>
  <!-- The row already carries the text for a screen reader. -->
  <div
    v-if="hint"
    ref="hintRef"
    aria-hidden="true"
    data-tour-card-hint
    class="pointer-events-none fixed z-10 max-w-[calc(100vw-1.6rem)] border border-on-surface-dim bg-surface-container px-x-sm py-xxx-sm text-body-sm text-on-surface"
    :style="hintStyle"
  >
    {{ hint.text }}
  </div>
</template>
