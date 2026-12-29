import type { SpotlightRect } from './spotlight';

const sameRect = (one: SpotlightRect | null, other: SpotlightRect | null): boolean =>
  one === other ||
  (one !== null &&
    other !== null &&
    one.x === other.x &&
    one.y === other.y &&
    one.width === other.width &&
    one.height === other.height);

function measure(element: Element): SpotlightRect | null {
  const { x, y, width, height } = element.getBoundingClientRect();
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

/**
 * Follows the place of an element in the window. Calls back at once and then only when it changed:
 * `null` while the element has no size or is not on the page. Nothing runs while nothing moves.
 * Returns the way to stop.
 */
export function followElementRect(element: Element, onChange: (rect: SpotlightRect | null) => void): () => void {
  let last: SpotlightRect | null = null;
  let position: IntersectionObserver | null = null;

  /**
   * Neither a resize nor a scroll tells that the layout around moved the element. An observer whose
   * root is exactly the box of the element does: any move takes a part of the element out of it.
   */
  function watchPosition(): void {
    position?.disconnect();
    position = null;
    if (!last) {
      return;
    }
    const { clientWidth, clientHeight } = document.documentElement;
    const insets = [last.y, clientWidth - last.x - last.width, clientHeight - last.y - last.height, last.x].map(
      (inset) => `${-Math.floor(inset)}px`,
    );
    position = new IntersectionObserver(update, { rootMargin: insets.join(' '), threshold: [0, 0.25, 0.5, 0.75, 1] });
    position.observe(element);
  }

  function update(): void {
    const next = measure(element);
    if (sameRect(last, next)) {
      return;
    }
    last = next;
    watchPosition();
    onChange(next);
  }

  const size = new ResizeObserver(update);
  size.observe(element);
  window.addEventListener('resize', update);
  // Scrolling does not bubble. The capture phase sees every scrolled panel.
  window.addEventListener('scroll', update, { capture: true, passive: true });

  last = measure(element);
  watchPosition();
  onChange(last);

  return () => {
    size.disconnect();
    position?.disconnect();
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, { capture: true });
  };
}
