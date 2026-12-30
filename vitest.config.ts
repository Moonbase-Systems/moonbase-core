import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  test: {
    include: ['app/**/__tests__/**/*.{spec,test}.ts', 'server/**/__tests__/**/*.{spec,test}.ts'],
    passWithNoTests: true,
  },
});
