const TABBABLE =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';

/** Elements that can take the focus, in document order, with the root itself when it is one. Also `tabindex="-1"`. */
export function focusableIn(root: Element | null): HTMLElement[] {
  if (!root) {
    return [];
  }
  return [root, ...root.querySelectorAll(TABBABLE)].filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement &&
      element.matches(TABBABLE) &&
      (element.tabIndex >= 0 || !Number.isNaN(parseInt(element.getAttribute('tabindex') ?? '', 10))) &&
      !element.matches(':disabled') &&
      element.closest('[inert]') === null &&
      element.checkVisibility({ visibilityProperty: true }),
  );
}

/** Elements the Tab key stops at, in document order, with the root itself when it is one. */
export function tabbableIn(root: Element | null): HTMLElement[] {
  return focusableIn(root).filter((element) => element.tabIndex >= 0);
}

/**
 * The stops of one part of a focus loop.
 *
 * - `active`: the element of this part that has the focus. It counts even when Tab does not stop at it.
 * - `focusable`: where to stop when Tab stops at nothing in this part. A menu is like that: the focus goes to the menu
 *   and the arrows lead on.
 */
export function loopStops<T>(
  tabbable: readonly T[],
  active: T | null,
  isBefore: (a: T, b: T) => boolean,
  focusable: readonly T[] = [],
): T[] {
  if (active !== null && !tabbable.includes(active)) {
    const after = tabbable.findIndex((stop) => isBefore(active, stop));
    return tabbable.toSpliced(after === -1 ? tabbable.length : after, 0, active);
  }
  return tabbable.length > 0 ? [...tabbable] : focusable.slice(0, 1);
}

/**
 * Where Tab goes in a loop over separate parts of the page, for example a card and the element it points at.
 *
 * `null`: the browser finds the next element by itself, because it is in the same part.
 */
export function nextInFocusLoop<T>(parts: readonly (readonly T[])[], active: T | null, backward: boolean): T | null {
  const filled = parts.filter((part) => part.length > 0);
  const at = active === null ? -1 : filled.findIndex((part) => part.includes(active));
  if (at === -1) {
    return (backward ? filled.at(-1)?.at(-1) : filled[0]?.[0]) ?? null;
  }
  const part = filled[at] ?? [];
  const atEdge = part.indexOf(active as T) === (backward ? 0 : part.length - 1);
  if (!atEdge) {
    return null;
  }
  const next = filled[(at + (backward ? -1 : 1) + filled.length) % filled.length];
  return (backward ? next?.at(-1) : next?.[0]) ?? null;
}
