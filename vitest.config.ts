import ts from 'typescript';
import { defineConfig } from 'vitest/config';
import { compileScript, parse } from 'vue/compiler-sfc';

/** Compiles `<script setup lang="ts">` components, so a test can render them without Nuxt. */
const vueComponents = {
  name: 'vue-components',
  transform(source: string, id: string) {
    if (!id.endsWith('.vue')) return;

    const { descriptor, errors } = parse(source, { filename: id });
    if (errors.length > 0) throw errors[0];

    const { content } = compileScript(descriptor, { id, inlineTemplate: true });
    const { outputText } = ts.transpileModule(content, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
    });

    return { code: outputText, map: null };
  },
};

export default defineConfig({
  plugins: [vueComponents],
  test: {
    include: ['app/**/__tests__/**/*.{spec,test}.ts', 'server/**/__tests__/**/*.{spec,test}.ts'],
    passWithNoTests: true,
  },
});
