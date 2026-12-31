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

  it('is not the current page in the tone signal', async () => {
    expect(await render({ tone: 'signal' })).not.toContain('aria-current');
    expect(await render({ active: true })).toContain('aria-current="page"');
  });

  it('loses the green layer when it is disabled in the tone signal', async () => {
    const html = await render({ tone: 'signal', disabled: true });

    expect(html).toMatch(/<button[^>]* class="[^"]*group\/text-button/);
    expect(html).toContain('group-disabled/text-button:hidden');
    expect(html).toContain('group-disabled/text-button:text-on-surface-dim');
  });

  it('has no class of the tone without it', async () => {
    expect(await render()).not.toContain('group');
    expect(await render({ active: true, disabled: true })).not.toContain('group');
  });
});
