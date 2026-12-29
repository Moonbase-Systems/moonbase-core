/** A difference below this is rounding, not a cut text. */
const ROUNDING_PX = 0.05;

export interface TextWidths {
  /** Whole pixels, as the browser reports them. */
  scrollWidth: number;
  clientWidth: number;
  /** Exact widths: the whole text, also its hidden part, and the room for it. */
  text: number;
  room: number;
}

/**
 * Is one line of text cut?
 *
 * `scrollWidth` alone misses a text that lacks less than a pixel, and the browser draws an ellipsis there too.
 */
export function isCut({ scrollWidth, clientWidth, text, room }: TextWidths): boolean {
  return scrollWidth > clientWidth || text - room > ROUNDING_PX;
}

export function measureText(element: HTMLElement): TextWidths {
  const range = document.createRange();
  range.selectNodeContents(element);
  const style = getComputedStyle(element);
  const inset = [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth]
    .map((value) => parseFloat(value) || 0)
    .reduce((sum, value) => sum + value, 0);
  return {
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
    text: range.getBoundingClientRect().width,
    room: element.getBoundingClientRect().width - inset,
  };
}
