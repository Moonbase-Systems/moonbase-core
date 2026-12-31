import { describe, expect, it } from 'vitest';

import { placeTourCardHint, TOUR_CARD_HINT_MIN_WIDTH, type TourCardHintOptions } from '../tour-card-hint';

const viewport = { width: 1440, height: 900 };
const row = (x: number, y = 240) => ({ x: x + 17, y, width: 326, height: 28 });
const card = (x: number) => ({ x, y: 72, width: 360, height: 415 });

/** Where the browser puts a hint of this size with that style. */
function box(options: TourCardHintOptions, size = options.hint) {
  const style = placeTourCardHint(options);
  const { width, height } = options.viewport;
  const px = (name: string) => (name in style ? Number.parseFloat(style[name] ?? '') : undefined);
  const boxWidth = Math.min(size.width, px('maxWidth') ?? size.width);
  const left = px('left') ?? width - (px('right') ?? 0) - boxWidth;
  const [min, middle, end] = (style.transform?.match(/[\d.]+(?=px)/g) ?? []).map(Number);
  const moved =
    min === undefined || middle === undefined || end === undefined
      ? 0
      : Math.max(min, Math.min(middle - size.height / 2, end - size.height));
  const top = (px('top') ?? height - (px('bottom') ?? 0) - size.height) + moved;
  return { left, right: left + boxWidth, top, bottom: top + size.height };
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

  it('wraps on the side with more room when no side has room for one line', () => {
    const long = { width: 695, height: 38 };
    const small = { width: 1024, height: 768 };
    const three = { width: 695, height: 78 };

    // 353 px on the left, 311 px on the right.
    expect(box({ hint: long, row: row(353), card: card(353), viewport: small }, three)).toEqual({
      left: 8,
      right: 345,
      top: 215,
      bottom: 293,
    });
    // 203 px on the left, 461 px on the right.
    expect(box({ hint: long, row: row(203), card: card(203), viewport: small }, three)).toEqual({
      left: 571,
      right: 1016,
      top: 215,
      bottom: 293,
    });
  });

  it('does not limit the width of a text that fits in one line', () => {
    const hint = { width: 194, height: 38 };

    expect(placeTourCardHint({ hint, row: row(769), card: card(769), viewport })).not.toHaveProperty('maxWidth');
  });

  it('stays in the window beside a row at its top or bottom', () => {
    const hint = { width: 695, height: 38 };
    const small = { width: 1024, height: 768 };
    const high = { width: 695, height: 118 };

    expect(box({ hint, row: row(353, 20), card: card(353), viewport: small }, high)).toMatchObject({ top: 8 });
    expect(box({ hint, row: row(353, 730), card: card(353), viewport: small }, high)).toMatchObject({ bottom: 760 });
  });

  it('stands under the row when no side has room for a readable width', () => {
    const hint = { width: 695, height: 38 };
    const cardX = TOUR_CARD_HINT_MIN_WIDTH + 16;
    const at = (x: number) =>
      placeTourCardHint({ hint, row: row(x), card: card(x), viewport: { width: x + 360 + 16, height: 768 } });

    expect(at(cardX)).toMatchObject({ maxWidth: '200px' });
    expect(at(cardX - 1)).toEqual({ left: '8px', top: '268px' });
  });

  it('stays in the window under the row', () => {
    const hint = { width: 544, height: 58 };
    const narrow = { width: 720, height: 768 };

    expect(box({ hint, row: row(180), card: card(180), viewport: narrow })).toMatchObject({
      left: 168,
      right: 712,
      top: 268,
    });
  });

  it('stands over a row at the bottom of the window', () => {
    const hint = { width: 374, height: 78 };
    const phone = { width: 390, height: 700 };

    expect(box({ hint, row: row(16, 610), card: card(16), viewport: phone })).toMatchObject({ top: 532, bottom: 610 });
  });
});
