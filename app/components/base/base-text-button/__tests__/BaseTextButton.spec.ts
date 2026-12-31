import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as vue from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BaseTextButton, type BaseTextButtonProps } from '..';

const render = (props: Partial<BaseTextButtonProps> = {}) =>
  renderToString(vue.createSSRApp(BaseTextButton, { text: 'Yes', ...props }));

describe('BaseTextButton', () => {
  // Nuxt imports them by itself in the app.
  beforeAll(() => {
    for (const [name, value] of Object.entries(vue)) {
      vi.stubGlobal(name, value);
    }
  });
  afterAll(() => vi.unstubAllGlobals());

  it('is not the current page in a tone', async () => {
    expect(await render({ tone: 'signal' })).not.toContain('aria-current');
    expect(await render({ tone: 'error' })).not.toContain('aria-current');
    expect(await render({ active: true })).toContain('aria-current="page"');
  });

  it('is red only in the tone error', async () => {
    const html = await render({ tone: 'error' });

    expect(html).toContain('text-error');
    expect(html).not.toContain('text-accent');
    expect(await render({ tone: 'signal' })).not.toContain('text-error');
    expect(await render()).not.toContain('text-error');
  });

  it.each([{}, { active: true }, { tone: 'signal' }, { tone: 'error' }] as const)(
    'is grey and has no coloured layer when it is disabled: %o',
    async (props) => {
      expect(await render(props)).not.toMatch(/text-on-surface-dim|hidden"/);

      const html = await render({ ...props, disabled: true });
      expect(html).toContain('<span class="text-on-surface-dim">Yes</span>');
      expect(html).toMatch(/<span class="absolute inset-0 text-(accent|error)[^"]* hidden" aria-hidden="true">/);
    },
  );

  it('still marks the current page when it is disabled', async () => {
    expect(await render({ active: true, disabled: true })).toContain('aria-current="page"');
  });

  it.each([{}, { active: true }, { tone: 'signal' }] as const)('darkens while it is pressed: %o', async (props) => {
    const html = await render(props);

    expect(html).toMatch(/<button[^>]* class="group\/text-button /);
    expect(html).toContain('group-active/text-button:text-accent-dim');
  });

  it('darkens in the tone error too, without a token for it', async () => {
    expect(await render({ tone: 'error' })).toContain('group-active/text-button:brightness-75');
  });
});
