import { beforeAll, describe, expect, it, vi } from 'vitest';
import { computed, createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BaseTransportControl, type BaseTransportControlProps } from '..';

vi.mock('../../base-status-badge/BaseStatusBadge.vue', () => ({
  default: { render: () => null },
}));

const labels = {
  group: 'Transport',
  status: 'idle',
  pause: 'Pause',
  resume: 'Resume',
  stop: 'Stop',
  stream: 'Stream',
  record: 'Record',
};

/** Opening tags of the buttons, by their text. */
async function buttons(props: Partial<BaseTransportControlProps> = {}) {
  const app = createSSRApp(BaseTransportControl, { labels, ...props });
  app.component('Icon', { render: () => null });
  const html = await renderToString(app);

  return Object.fromEntries(
    [...html.matchAll(/(<button[^>]*>)(.*?)<\/button>/gs)].map(([, tag = '', content = '']) => [
      content.replace(/<!--.*?-->/gs, '').trim(),
      tag,
    ]),
  );
}

describe('BaseTransportControl', () => {
  // Nuxt imports it by itself in the app.
  beforeAll(() => {
    vi.stubGlobal('computed', computed);

    return () => vi.unstubAllGlobals();
  });

  it('puts the attributes on the button they are for', async () => {
    const { Stream, Record } = await buttons({
      streamAttrs: { 'data-testid': 'stream', 'aria-describedby': 'hint' },
      recordAttrs: { 'data-testid': 'record' },
    });

    expect(Stream).toContain('data-testid="stream"');
    expect(Stream).toContain('aria-describedby="hint"');
    expect(Record).toContain('data-testid="record"');
    expect(Record).not.toContain('aria-describedby');
  });

  it('leaves the other button as it was', async () => {
    const plain = await buttons();
    const { Stream, Record } = await buttons({ streamAttrs: { 'data-testid': 'stream' } });

    expect(Stream).toBe(plain.Stream?.replace('<button', '<button data-testid="stream"'));
    expect(Record).toBe(plain.Record);
  });

  it('adds nothing without the props', async () => {
    const { Stream, Record } = await buttons();

    expect(Stream).toMatch(/^<button type="button" class="[^"]*">$/);
    expect(Record).toBe(Stream);
  });

  it('keeps its own type and disabled state', async () => {
    const attrs = { type: 'submit', disabled: false } as BaseTransportControlProps['streamAttrs'];
    const { Stream } = await buttons({ streamAttrs: attrs, streamDisabled: true });

    expect(Stream).toContain('type="button"');
    expect(Stream).toContain(' disabled');
  });

  it.each(['live', 'paused'] as const)('does not use them in the state %s', async (state) => {
    const attrs = { 'data-testid': 'start' };

    expect(await buttons({ state, streamAttrs: attrs, recordAttrs: attrs })).toEqual(await buttons({ state }));
  });
});
