import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as vue from 'vue';
import { renderToString } from 'vue/server-renderer';

import { BaseTreeItem } from '..';

function render(props: Record<string, unknown> = {}) {
  const app = vue.createSSRApp(BaseTreeItem, { label: 'Camera', ...props });
  app.component('BaseRevealList', { render: () => null });
  return renderToString(app);
}

describe('BaseTreeItem', () => {
  // Nuxt imports them by itself in the app.
  beforeAll(() => {
    for (const [name, value] of Object.entries(vue)) {
      vi.stubGlobal(name, value);
    }
  });
  afterAll(() => vi.unstubAllGlobals());

  it.each([{}, { expandable: true }, { expandable: true, open: true }, { expandable: true, interactiveLabel: false }])(
    'draws its row once: %o',
    async (props) => {
      const html = await render(props);

      expect(html.match(/Camera/g)).toHaveLength(1);
    },
  );
});
