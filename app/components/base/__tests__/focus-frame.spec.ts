import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as vue from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BaseColorSwatch } from '../base-color-swatch';
import { BaseIconButton } from '../base-icon-button';
import { BaseIconRail } from '../base-icon-rail';
import { BaseOptionButton } from '../base-option-button';
import { BaseSelectPill } from '../base-select-pill';
import { BaseTextButton } from '../base-text-button';
import { BaseToggleDot } from '../base-toggle-dot';
import { BaseTransportControl } from '../base-transport-control';
import { BaseTreeItem } from '../base-tree-item';

const transport = {
  group: 'Transport',
  status: 'live',
  pause: 'Pause',
  resume: 'Resume',
  stop: 'Stop',
  stream: 'Stream',
  record: 'Record',
};

const cases: [name: string, component: vue.Component, props: Record<string, unknown>, buttons: number][] = [
  ['BaseColorSwatch', BaseColorSwatch, { modelValue: '#ffffff' }, 1],
  ['BaseIconButton', BaseIconButton, { label: 'Add', class: 'size-row' }, 1],
  ['BaseIconRail', BaseIconRail, { modelValue: 'a', items: ['a', 'b'].map((id) => ({ id, label: id })) }, 2],
  ['BaseOptionButton', BaseOptionButton, { label: 'Text', class: 'text-body-sm' }, 1],
  ['BaseSelectPill', BaseSelectPill, { label: 'Source', value: 'Camera' }, 1],
  ['BaseTextButton', BaseTextButton, { text: 'Yes', class: 'text-body-sm' }, 1],
  ['BaseToggleDot', BaseToggleDot, { label: 'Cursor', modelValue: true }, 1],
  ['BaseTransportControl, idle', BaseTransportControl, { labels: transport }, 2],
  ['BaseTransportControl, live', BaseTransportControl, { labels: transport, state: 'live' }, 2],
  ['BaseTransportControl, paused', BaseTransportControl, { labels: transport, state: 'paused' }, 2],
  ['BaseTreeItem', BaseTreeItem, { label: 'Camera' }, 1],
];

describe('focus frame', () => {
  // Nuxt imports them by itself in the app.
  beforeAll(() => {
    for (const [name, value] of Object.entries(vue)) {
      vi.stubGlobal(name, value);
    }
  });
  afterAll(() => vi.unstubAllGlobals());

  /**
   * An outline: the gap inside it shows the background, whatever it is.
   * `cn` takes `outline` and `outline-2` for the same thing and drops the first one, so the style has its own class.
   */
  it.each(cases)('is complete on every button of %s', async (_name, component, props, count) => {
    const app = vue.createSSRApp(component, props);
    for (const name of ['Icon', 'BaseRevealList']) {
      app.component(name, { render: () => null });
    }
    const buttons = (await renderToString(app)).match(/<button[^>]*>/g) ?? [];

    expect(buttons).toHaveLength(count);
    for (const button of buttons) {
      for (const name of ['outline-2', 'outline-offset-2', 'outline-accent', '[outline-style:solid]']) {
        expect(button).toContain(`focus-visible:${name}`);
      }
      expect(button).not.toMatch(/outline-none|ring-/);
    }
  });
});
