<script setup lang="ts">
const props = defineProps<{ n: number; total: number; unavailable: readonly number[] }>();

function segmentClass(position: number): string {
  if (props.unavailable.includes(position)) {
    return 'border border-dashed border-on-surface-dim';
  }
  if (position === props.n) {
    return 'bg-accent';
  }
  return position < props.n ? 'bg-accent-dim' : 'bg-line';
}
</script>

<template>
  <!-- The label above says the same in words. -->
  <div
    aria-hidden="true"
    class="flex gap-[0.3rem]"
  >
    <span
      v-for="position in total"
      :key="position"
      :class="['h-tiny flex-1', segmentClass(position)]"
    />
  </div>
</template>
