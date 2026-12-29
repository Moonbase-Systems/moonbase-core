<script setup lang="ts">
import { onLongPress, unrefElement, useEventListener, useResizeObserver } from '@vueuse/core';
import {
  Primitive,
  type PrimitiveProps,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui';
import type { ComponentPublicInstance } from 'vue';

import { isCut, measureText } from '../../../utils/truncation';
import type { BaseTooltipProps } from '.';

const props = withDefaults(defineProps<BaseTooltipProps>(), {
  disabled: false,
  onlyWhenCut: false,
  side: 'top',
  align: 'center',
});

defineSlots<{
  /** One element. It gets the listeners and the ARIA attributes. */
  default: () => unknown;
}>();

const HOVER_MS = 400;
const HOLD_MS = 500;
/** What takes the keyboard focus for the text inside it. */
const CONTROL =
  'a[href], button, summary, [role="button"], [role^="menuitem"], [role="option"], [role="tab"], [role="treeitem"]';

const triggerRef = useTemplateRef<ComponentPublicInstance<PrimitiveProps>>('triggerRef');
const trigger = computed(() => {
  const root: Node | null | undefined = unrefElement(triggerRef);
  // The server has no HTMLElement.
  if (!root) {
    return null;
  }
  // With a comment in the slot the root is a text or comment node, and the element comes after it.
  const element = root instanceof CharacterData ? root.nextElementSibling : root;
  return element instanceof HTMLElement ? element : null;
});

const isOpen = ref(false);
const cut = ref(false);
const control = shallowRef<HTMLElement | null>(null);
const enabled = computed(() => !props.disabled && props.text !== '' && (!props.onlyWhenCut || cut.value));

/** The page already holds the whole text, so a screen reader must not get it twice. */
const triggerAttrs = computed(() =>
  props.onlyWhenCut
    ? {
        'aria-describedby': undefined,
        ...(enabled.value &&
          !control.value && {
            tabindex: 0,
            class: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
          }),
      }
    : {},
);

function measure() {
  cut.value = props.onlyWhenCut && trigger.value !== null && isCut(measureText(trigger.value));
}

useResizeObserver(trigger, measure);
watch([trigger, () => props.text, () => props.onlyWhenCut], measure, { flush: 'post' });
// Fonts change the width of the text, not of the element.
useEventListener(() => (import.meta.client ? document.fonts : null), 'loadingdone', measure);

watch(trigger, (element) => {
  control.value = element?.parentElement?.closest<HTMLElement>(CONTROL) ?? null;
});
watch(enabled, (value) => {
  if (!value) {
    isOpen.value = false;
  }
});

useEventListener(control, 'focus', () => {
  if (enabled.value && control.value?.matches(':focus-visible')) {
    isOpen.value = true;
  }
});
useEventListener(control, 'blur', () => {
  isOpen.value = false;
});

// ---------- Touch: reka-ui opens a tooltip for a mouse and for the focus only.

const touching = ref(false);
let held = false;

useEventListener(trigger, 'pointerdown', (event: PointerEvent) => {
  held = false;
  touching.value = event.pointerType === 'touch';
});
useEventListener(trigger, ['pointerup', 'pointercancel'], () => {
  touching.value = false;
});
onLongPress(
  trigger,
  (event) => {
    if (event.pointerType === 'touch' && enabled.value) {
      held = true;
      isOpen.value = true;
    }
  },
  { delay: HOLD_MS },
);
/** Holding asks what this is. Lifting the finger must not also press it. */
useEventListener(
  trigger,
  'click',
  (event: MouseEvent) => {
    if (held) {
      held = false;
      event.preventDefault();
      event.stopPropagation();
    }
  },
  { capture: true },
);
</script>

<template>
  <TooltipProvider :delay-duration="HOVER_MS">
    <TooltipRoot
      v-model:open="isOpen"
      :disabled="!enabled"
      ignore-non-keyboard-focus
    >
      <TooltipTrigger as-child>
        <Primitive
          ref="triggerRef"
          as-child
          v-bind="triggerAttrs"
          :class="enabled && touching && 'select-none'"
        >
          <slot />
        </Primitive>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          :side="side"
          :align="align"
          :side-offset="8"
          :collision-padding="8"
          :aria-label="text"
          :aria-hidden="onlyWhenCut || undefined"
          class="z-50 max-w-[40rem] select-none break-words border border-on-surface-dim bg-surface-container px-xxx-sm py-tiny font-sans text-body-x-sm font-normal text-on-surface motion-safe:animate-appear"
        >
          {{ text }}
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
