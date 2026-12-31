<script setup lang="ts">
import { cn } from '../../../utils/tailwind.utils';
import type { BaseIconButtonProps } from '.';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BaseIconButtonProps>(), {
  disabled: false,
  type: 'button',
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

function onClick(event: MouseEvent) {
  if (props.disabled) {
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    v-bind="$attrs"
    :type="type"
    :disabled="disabled"
    :aria-label="label"
    :class="
      cn(
        'inline-flex shrink-0 items-center justify-center text-on-surface transition-colors duration-short',
        'hover:text-accent active:text-accent-dim',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent focus-visible:[outline-style:solid]',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-on-surface-dim',
        props.class,
      )
    "
    @click="onClick"
  >
    <slot />
  </button>
</template>
