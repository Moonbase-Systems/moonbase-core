<script setup lang="ts">
import { type BrandLogoProps, brandLogoVariants } from '.';

withDefaults(defineProps<BrandLogoProps>(), {
  size: 'default',
  label: 'Moonbase',
  product: undefined,
});
</script>

<template>
  <span :class="brandLogoVariants({ size })">
    <span class="sr-only">{{ product ? `${label} ${product}` : label }}</span>
    <svg
      class="size-[1.143em] shrink-0"
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <path
        class="fill-brand-mark"
        d="M0 0h12v2H2v10H0zM32 32H20v-2h10V20h2z"
      />
      <circle
        class="fill-current"
        cx="16"
        cy="16"
        r="6"
      />
    </svg>
    <!-- Lalezar capitals sit above the middle of the line box: 0.11em puts them on the centre of the signet. -->
    <span
      class="relative top-[0.11em]"
      aria-hidden="true"
      >MOONBASE</span
    >
    <template v-if="product">
      <span
        class="h-[0.857em] w-px shrink-0 bg-current"
        aria-hidden="true"
      />
      <span
        class="font-mono text-[0.43em] uppercase tracking-label"
        aria-hidden="true"
        >{{ product }}</span
      >
    </template>
  </span>
</template>
