import { describe, expect, it } from 'vitest';

import { placeSpotlightCard, placeSpotlightFoot, spotlightClipPath, spotlightHole, spotlightSides } from '../spotlight';

const viewport = { width: 1440, height: 900 };
const card = { width: 360, height: 264 };

describe('spotlightHole', () => {
  it('leaves 8 px around the element', () => {
    expect(spotlightHole({ x: 212, y: 65, width: 28, height: 28 }, viewport)).toEqual({
      x: 204,
      y: 57,
      width: 44,
      height: 44,
    });
  });

  it('gives up the space around at the edge of the window, 4 px from it', () => {
    expect(spotlightHole({ x: 0, y: 0, width: 1440, height: 900 }, viewport)).toEqual({
      x: 4,
      y: 4,
      width: 1432,
      height: 892,
    });
  });

  it('cuts an element that is partly out of the window', () => {
    expect(spotlightHole({ x: 1400, y: 100, width: 200, height: 50 }, viewport)).toEqual({
      x: 1392,
      y: 92,
      width: 44,
      height: 66,
    });
  });

  it('is on whole pixels', () => {
    expect(spotlightHole({ x: 100.4, y: 100.6, width: 50.2, height: 20.1 }, viewport)).toEqual({
      x: 92,
      y: 93,
      width: 67,
      height: 36,
    });
  });

  it.each([
    ['without a size', { x: 10, y: 10, width: 0, height: 20 }],
    ['above the window', { x: 10, y: -50, width: 20, height: 50 }],
    ['below the window', { x: 10, y: 900, width: 20, height: 50 }],
    ['left of the window', { x: -20, y: 10, width: 20, height: 50 }],
    ['right of the window', { x: 1440, y: 10, width: 20, height: 50 }],
  ])('is nothing for an element %s', (_, rect) => {
    expect(spotlightHole(rect, viewport)).toBeNull();
  });
});

describe('spotlightClipPath', () => {
  it('cuts the hole out of the whole window', () => {
    expect(spotlightClipPath({ x: 10, y: 20, width: 30, height: 40 })).toBe(
      'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 10px 20px, 10px 60px, 40px 60px, 40px 20px, 10px 20px)',
    );
  });

  it('covers everything without a hole', () => {
    expect(spotlightClipPath(null)).toBeUndefined();
  });
});

describe('spotlightSides', () => {
  it('tries below and above first for a wide hole, the sides first for the others', () => {
    expect(spotlightSides({ width: 300, height: 40 }, 'auto')).toEqual(['bottom', 'top', 'right', 'left']);
    expect(spotlightSides({ width: 40, height: 40 }, 'auto')).toEqual(['right', 'left', 'bottom', 'top']);
  });

  it('puts the wanted side first', () => {
    expect(spotlightSides({ width: 300, height: 40 }, 'left')).toEqual(['left', 'bottom', 'top', 'right']);
  });
});

describe('placeSpotlightCard', () => {
  it('stands right of a panel at the left edge, with the connector 24 px below its top', () => {
    expect(
      placeSpotlightCard({ hole: { x: 8, y: 57, width: 240, height: 595 }, card, viewport, topInset: 49 }),
    ).toEqual({ side: 'right', x: 272, y: 57, connector: { x: 248, y: 81, width: 24, height: 1 } });
  });

  it('stands left of a panel at the right edge, below the top bar', () => {
    expect(
      placeSpotlightCard({ hole: { x: 972, y: 41, width: 464, height: 855 }, card, viewport, topInset: 49 }),
    ).toEqual({ side: 'left', x: 588, y: 57, connector: { x: 948, y: 81, width: 24, height: 1 } });
  });

  it('stands below a wide element at the top and stays 16 px from the right edge', () => {
    expect(placeSpotlightCard({ hole: { x: 1300, y: 4, width: 136, height: 40 }, card, viewport })).toEqual({
      side: 'bottom',
      x: 1064,
      y: 68,
      connector: { x: 1324, y: 44, width: 1, height: 24 },
    });
  });

  it('stands above a wide element at the bottom', () => {
    expect(placeSpotlightCard({ hole: { x: 272, y: 496, width: 692, height: 280 }, card, viewport })).toEqual({
      side: 'top',
      x: 272,
      y: 208,
      connector: { x: 296, y: 472, width: 1, height: 24 },
    });
  });

  it('takes the wanted side when it has room, and another one when it has not', () => {
    const hole = { x: 600, y: 300, width: 100, height: 100 };
    expect(placeSpotlightCard({ hole, card, viewport, side: 'left' }).side).toBe('left');
    expect(placeSpotlightCard({ hole: { ...hole, x: 100 }, card, viewport, side: 'left' }).side).toBe('right');
  });

  it('leaves a side where the connector would miss the hole', () => {
    // Moved up from the bottom edge, the card is no longer level with the hole.
    const hole = { x: 100, y: 840, width: 44, height: 44 };
    expect(placeSpotlightCard({ hole, card, viewport }).side).toBe('top');
  });

  it('stands inside a hole that fills the window, 24 px from its corner', () => {
    expect(placeSpotlightCard({ hole: { x: 251, y: 98, width: 897, height: 798 }, card, viewport })).toEqual({
      side: 'inside',
      x: 764,
      y: 608,
      connector: null,
    });
  });

  it('does not cover a small hole while a side without a connector has room', () => {
    const hole = { x: 100, y: 840, width: 20, height: 20 };
    const placed = placeSpotlightCard({ hole, card, viewport });
    expect(placed.side).not.toBe('inside');
    expect(placed.connector).toBeNull();
  });

  it('stands in the middle without a hole', () => {
    expect(placeSpotlightCard({ hole: null, card, viewport })).toEqual({
      side: 'center',
      x: 540,
      y: 318,
      connector: null,
    });
  });

  it('stays in a window smaller than the card', () => {
    const placed = placeSpotlightCard({
      hole: { x: 4, y: 4, width: 300, height: 200 },
      card: { width: 288, height: 400 },
      viewport: { width: 320, height: 256 },
    });
    expect(placed.x).toBeGreaterThanOrEqual(0);
    expect(placed.y).toBeGreaterThanOrEqual(0);
  });
});

describe('placeSpotlightFoot', () => {
  it('stands 24 px from the bottom, in the middle', () => {
    expect(placeSpotlightFoot({ width: 360, height: 66 }, viewport)).toEqual({
      side: 'foot',
      x: 540,
      y: 810,
      connector: null,
    });
  });
});
