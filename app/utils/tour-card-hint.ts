import type { SpotlightRect, SpotlightSize } from './spotlight';

/** Space between the hint and the card, and between the hint and the edge of the window. */
export const TOUR_CARD_HINT_GAP = 8;

/** The narrowest hint that still wraps beside the card: about 25 characters in a line. Below it a line has 2-3 words. */
export const TOUR_CARD_HINT_MIN_WIDTH = 200;

export type TourCardHintOptions = {
  /** Size without a limit of the width from here. */
  hint: SpotlightSize;
  /** The row of the list that the hint is about. */
  row: SpotlightRect;
  card: SpotlightRect;
  /** Without scrollbars: a fixed element counts `right` and `bottom` from there. */
  viewport: SpotlightSize;
};

/**
 * CSS position of the hint: beside the card, in the middle of the row, or at the row when no side has room.
 * A text too long for one line beside the card wraps there, on the side with more room.
 * The edge at the card or the row is the fixed one, so another size of the hint never moves it over them.
 */
export function placeTourCardHint({ hint, row, card, viewport }: TourCardHintOptions): Record<string, string> {
  const cardRight = card.x + card.width;
  const leftRoom = card.x - 2 * TOUR_CARD_HINT_GAP;
  const rightRoom = viewport.width - cardRight - 2 * TOUR_CARD_HINT_GAP;
  const room = Math.max(leftRoom, rightRoom);
  const wraps = hint.width > room;

  if (!wraps || room >= TOUR_CARD_HINT_MIN_WIDTH) {
    const onLeft = wraps ? leftRoom >= rightRoom : hint.width <= leftRoom;
    const middle = row.y + row.height / 2;
    return {
      ...(onLeft
        ? { right: `${viewport.width - card.x + TOUR_CARD_HINT_GAP}px` }
        : { left: `${cardRight + TOUR_CARD_HINT_GAP}px` }),
      ...(wraps ? { maxWidth: `${room}px` } : {}),
      top: '0px',
      // 50% and 100% are of the hint: its height after wrapping is not known here.
      transform: `translateY(clamp(${TOUR_CARD_HINT_GAP}px, ${middle}px - 50%, ${viewport.height - TOUR_CARD_HINT_GAP}px - 100%))`,
    };
  }

  const maxLeft = viewport.width - TOUR_CARD_HINT_GAP - hint.width;
  const left = `${Math.max(TOUR_CARD_HINT_GAP, Math.min(row.x, maxLeft))}px`;
  const rowBottom = row.y + row.height;
  const fitsUnder = rowBottom + hint.height <= viewport.height - TOUR_CARD_HINT_GAP;
  const fitsOver = row.y - hint.height >= TOUR_CARD_HINT_GAP;
  return fitsUnder || !fitsOver ? { left, top: `${rowBottom}px` } : { left, bottom: `${viewport.height - row.y}px` };
}
