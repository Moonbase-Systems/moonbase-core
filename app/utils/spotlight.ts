/** A box in the window, in CSS pixels. */
export type SpotlightRect = { x: number; y: number; width: number; height: number };

export type SpotlightSize = { width: number; height: number };

export type SpotlightSide = 'top' | 'right' | 'bottom' | 'left';

export type SpotlightPlacement = {
  /** `inside`: over the hole, when no side has room. `center` and `foot`: without a hole. */
  side: SpotlightSide | 'inside' | 'center' | 'foot';
  x: number;
  y: number;
  /** The line from the hole to the card. */
  connector: SpotlightRect | null;
};

/** Space between the element and the frame around it. */
export const SPOTLIGHT_PADDING = 8;
/** The frame stays this far from the edge of the window. */
export const SPOTLIGHT_EDGE = 4;
/** Space between the frame and the card, and the length of the connector. */
export const SPOTLIGHT_GAP = 24;
/** The card stays this far from the edge of the window. */
export const SPOTLIGHT_CARD_EDGE = 16;
/** The connector leaves the card this far from its corner. */
const CONNECTOR_OFFSET = 24;
/** A card at the side of the hole stays this far below the top bar. */
const TOP_INSET_GAP = 8;

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(value, max));

/** The hole around an element. `null` when nothing of the element is in the window. */
export function spotlightHole(
  rect: SpotlightRect,
  viewport: SpotlightSize,
  padding = SPOTLIGHT_PADDING,
): SpotlightRect | null {
  const outside =
    rect.width <= 0 ||
    rect.height <= 0 ||
    rect.x >= viewport.width ||
    rect.y >= viewport.height ||
    rect.x + rect.width <= 0 ||
    rect.y + rect.height <= 0;
  if (outside) {
    return null;
  }
  const left = Math.round(Math.max(SPOTLIGHT_EDGE, rect.x - padding));
  const top = Math.round(Math.max(SPOTLIGHT_EDGE, rect.y - padding));
  const right = Math.round(Math.min(viewport.width - SPOTLIGHT_EDGE, rect.x + rect.width + padding));
  const bottom = Math.round(Math.min(viewport.height - SPOTLIGHT_EDGE, rect.y + rect.height + padding));
  return right > left && bottom > top ? { x: left, y: top, width: right - left, height: bottom - top } : null;
}

/** `clip-path` that covers the window except the hole. What it cuts out takes no clicks either. */
export function spotlightClipPath(hole: SpotlightRect | null): string | undefined {
  if (!hole) {
    return undefined;
  }
  const left = `${hole.x}px`;
  const top = `${hole.y}px`;
  const right = `${hole.x + hole.width}px`;
  const bottom = `${hole.y + hole.height}px`;
  const corners = [
    '0 0',
    '100% 0',
    '100% 100%',
    '0 100%',
    '0 0',
    `${left} ${top}`,
    `${left} ${bottom}`,
    `${right} ${bottom}`,
    `${right} ${top}`,
    `${left} ${top}`,
  ];
  return `polygon(evenodd, ${corners.join(', ')})`;
}

/** The order in which the sides are tried. */
export function spotlightSides(hole: SpotlightSize, preferred: SpotlightSide | 'auto'): SpotlightSide[] {
  const order: SpotlightSide[] =
    hole.width > hole.height ? ['bottom', 'top', 'right', 'left'] : ['right', 'left', 'bottom', 'top'];
  return preferred === 'auto' ? order : [preferred, ...order.filter((side) => side !== preferred)];
}

export type SpotlightCardOptions = {
  hole: SpotlightRect | null;
  card: SpotlightSize;
  viewport: SpotlightSize;
  side?: SpotlightSide | 'auto';
  /** Height of a bar at the top of the window that a card at the side must not cover. */
  topInset?: number;
};

type Candidate = SpotlightPlacement & { fits: boolean };

function candidate(side: SpotlightSide, hole: SpotlightRect, options: SpotlightCardOptions): Candidate {
  const { card, viewport, topInset = 0 } = options;
  const maxX = viewport.width - SPOTLIGHT_CARD_EDGE - card.width;
  const maxY = viewport.height - SPOTLIGHT_CARD_EDGE - card.height;
  const holeRight = hole.x + hole.width;
  const holeBottom = hole.y + hole.height;

  if (side === 'left' || side === 'right') {
    const minY = Math.max(SPOTLIGHT_CARD_EDGE, topInset > 0 ? topInset + TOP_INSET_GAP : 0);
    const x = side === 'right' ? holeRight + SPOTLIGHT_GAP : hole.x - SPOTLIGHT_GAP - card.width;
    const y = clamp(hole.y, minY, Math.max(minY, maxY));
    const lineY = y + CONNECTOR_OFFSET;
    const reaches = lineY >= hole.y && lineY <= holeBottom;
    return {
      side,
      x,
      y,
      fits: x >= SPOTLIGHT_CARD_EDGE && x <= maxX && y <= maxY,
      connector: reaches
        ? { x: side === 'right' ? holeRight : hole.x - SPOTLIGHT_GAP, y: lineY, width: SPOTLIGHT_GAP, height: 1 }
        : null,
    };
  }

  const x = clamp(hole.x, SPOTLIGHT_CARD_EDGE, Math.max(SPOTLIGHT_CARD_EDGE, maxX));
  const y = side === 'bottom' ? holeBottom + SPOTLIGHT_GAP : hole.y - SPOTLIGHT_GAP - card.height;
  const lineX = Math.max(hole.x, x) + CONNECTOR_OFFSET;
  const reaches = lineX <= holeRight && lineX <= x + card.width;
  return {
    side,
    x,
    y,
    fits: y >= SPOTLIGHT_CARD_EDGE && y <= maxY && x <= maxX,
    connector: reaches
      ? { x: lineX, y: side === 'bottom' ? holeBottom : hole.y - SPOTLIGHT_GAP, width: 1, height: SPOTLIGHT_GAP }
      : null,
  };
}

/** Where the card stands: beside the hole, inside a hole that fills the window, or in the middle without one. */
export function placeSpotlightCard(options: SpotlightCardOptions): SpotlightPlacement {
  const { hole, card, viewport, side = 'auto' } = options;
  const maxX = Math.max(SPOTLIGHT_CARD_EDGE, viewport.width - SPOTLIGHT_CARD_EDGE - card.width);
  const maxY = Math.max(SPOTLIGHT_CARD_EDGE, viewport.height - SPOTLIGHT_CARD_EDGE - card.height);

  if (!hole) {
    return {
      side: 'center',
      x: Math.max(0, Math.round((viewport.width - card.width) / 2)),
      y: Math.max(0, Math.round((viewport.height - card.height) / 2)),
      connector: null,
    };
  }

  const fitting = spotlightSides(hole, side)
    .map((name) => candidate(name, hole, options))
    .filter((option) => option.fits);
  const holdsCard = hole.width >= card.width + 2 * SPOTLIGHT_GAP && hole.height >= card.height + 2 * SPOTLIGHT_GAP;
  // A small hole must not disappear under the card, so there a side without the connector is still better.
  const best = fitting.find((option) => option.connector) ?? (holdsCard ? undefined : fitting[0]);
  if (best) {
    return { side: best.side, x: best.x, y: best.y, connector: best.connector };
  }
  return {
    side: 'inside',
    x: clamp(hole.x + hole.width - SPOTLIGHT_GAP - card.width, SPOTLIGHT_CARD_EDGE, maxX),
    y: clamp(hole.y + hole.height - SPOTLIGHT_GAP - card.height, SPOTLIGHT_CARD_EDGE, maxY),
    connector: null,
  };
}

/** At the bottom of the window, in the middle: a card that leaves the window free to use. */
export function placeSpotlightFoot(card: SpotlightSize, viewport: SpotlightSize): SpotlightPlacement {
  return {
    side: 'foot',
    x: Math.max(0, Math.round((viewport.width - card.width) / 2)),
    y: Math.max(0, viewport.height - SPOTLIGHT_GAP - card.height),
    connector: null,
  };
}
