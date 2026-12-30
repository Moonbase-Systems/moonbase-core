import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as vue from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BaseTourCard, type BaseTourCardProps } from '..';

const step: BaseTourCardProps = {
  label: 'Step 2 of 3',
  title: 'Mixer',
  body: 'Every channel has a level.',
  progress: { n: 2, total: 3 },
  primaryLabel: 'Next',
  secondaryLabel: 'Back',
};
const slider = () => vue.h('input', { type: 'range' });

async function render(props: Partial<BaseTourCardProps> = {}, slot?: () => unknown) {
  const app = vue.createSSRApp(() => vue.h(BaseTourCard, { ...step, ...props }, slot && { default: slot }));
  app.component('Icon', { render: () => null });

  return (await renderToString(app)).replace(/<!--.*?-->/gs, '');
}

describe('BaseTourCard', () => {
  // Nuxt imports them by itself in the app.
  beforeAll(() => {
    for (const [name, value] of Object.entries(vue)) {
      vi.stubGlobal(name, value);
    }
  });
  afterAll(() => vi.unstubAllGlobals());

  it('puts the content of the step between the body and the buttons', async () => {
    const html = await render({ state: 'waiting', statusText: 'Do this' }, slider);
    const order = [step.body ?? '', '<input type="range">', 'Do this', 'Next'].map((part) => html.indexOf(part));

    expect(order).not.toContain(-1);
    expect(order).toEqual(order.toSorted((a, b) => a - b));
  });

  it('has no place for the content without the slot', async () => {
    expect(await render()).not.toContain('data-tour-card-content');
  });

  it('hides the content together with the body in an unavailable step', async () => {
    const html = await render({ state: 'unavailable', statusText: 'Not now' }, slider);

    expect(html).not.toContain('<input');
    expect(html).toBe(await render({ state: 'unavailable', statusText: 'Not now' }));
  });
});
