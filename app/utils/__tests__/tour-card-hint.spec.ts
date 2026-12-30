import { describe, expect, it } from 'vitest';

import { placeTourCardHint, type TourCardHintOptions } from '../tour-card-hint';

const viewport = { width: 1440, height: 900 };
const row = (x: number, y = 240) => ({ x: x + 17, y, width: 326, height: 28 });
const card = (x: number) => ({ x, y: 72, width: 360, height: 415 });

/** Where the browser puts a hint of this size with that style. */
function box(options: TourCardHintOptions, size = options.hint) {
  const style = placeTourCardHint(options);
  const { width, height } = options.viewport;
  const px = (name: string) => (name in style ? Number.parseFloat(style[name] ?? '') : undefined);
  const left = px('left') ?? width - (px('right') ?? 0) - size.width;
  const top = (px('top') ?? height - (px('bottom') ?? 0) - size.height) - (style.transform ? size.height / 2 : 0);
  return { left, right: left + size.width, top, bottom: top + size.height };
}

describe('placeTourCardHint', () => {
  it('stands left of the card, in the middle of the row', () => {
    const hint = { width: 194, height: 38 };

    expect(box({ hint, row: row(769), card: card(769), viewport })).toEqual({
      left: 567,
      right: 761,
      top: 235,
      bottom: 273,
    });
  });

  it('keeps its place when the text turns out wider and lower than measured', () => {
    // Measured in two lines, shown in one.
    const options = { hint: { width: 671, height: 58 }, row: row(769), card: card(769), viewport };

    expect(box(options, { width: 695, height: 38 })).toMatchObject({ right: 761, top: 235, bottom: 273 });
  });

  it('stands right of a card at the left edge of the window', () => {
    const hint = { width: 695, height: 38 };

    expect(box({ hint, row: row(16), card: card(16), viewport })).toMatchObject({ left: 384, top: 235 });
  });

  it('stands under the row when no side has room', () => {
    const hint = { width: 695, height: 38 };
    const narrow = { width: 1024, height: 768 };

    expect(box({ hint, row: row(203), card: card(203), viewport: narrow })).toMatchObject({ left: 220, top: 268 });
  });

  it('stays in the window under the row', () => {
    const hint = { width: 1008, height: 58 };
    const narrow = { width: 1024, height: 768 };

    expect(box({ hint, row: row(203), card: card(203), viewport: narrow })).toMatchObject({ left: 8, right: 1016 });
  });

  it('stands over a row at the bottom of the window', () => {
    const hint = { width: 374, height: 78 };
    const phone = { width: 390, height: 700 };

    expect(box({ hint, row: row(16, 610), card: card(16), viewport: phone })).toMatchObject({ top: 532, bottom: 610 });
  });
});
