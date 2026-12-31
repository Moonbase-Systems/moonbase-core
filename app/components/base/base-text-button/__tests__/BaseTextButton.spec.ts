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

  it.each([{}, { active: true }, { tone: 'signal' }] as const)(
    'is grey and has no green layer when it is disabled: %o',
    async (props) => {
      expect(await render(props)).not.toMatch(/text-on-surface-dim|hidden"/);

      const html = await render({ ...props, disabled: true });
      expect(html).toContain('<span class="text-on-surface-dim">Yes</span>');
      expect(html).toMatch(/<span class="absolute inset-0 text-accent[^"]* hidden" aria-hidden="true">/);
    },
  );

  it('keeps every class of the focus frame', async () => {
    // `cn` takes `outline` and `outline-2` for the same thing and drops the first one.
    const html = await render({ class: 'text-body-sm' });

    for (const name of ['outline-2', 'outline-offset-2', 'outline-accent', '[outline-style:solid]']) {
      expect(html).toContain(`focus-visible:${name}`);
    }
  });

  it('still marks the current page when it is disabled', async () => {
    expect(await render({ active: true, disabled: true })).toContain('aria-current="page"');
  });

  it('darkens only in the tone signal', async () => {
    expect(await render({ tone: 'signal' })).toContain('text-accent-dim');
    expect(await render()).not.toContain('text-accent-dim');
  });
});
