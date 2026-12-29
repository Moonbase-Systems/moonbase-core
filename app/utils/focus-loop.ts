const TABBABLE =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';

/** Elements the Tab key stops at, in document order, with the root itself when it is one. */
export function tabbableIn(root: Element | null): HTMLElement[] {
  if (!root) {
    return [];
  }
  return [root, ...root.querySelectorAll(TABBABLE)].filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement &&
      element.matches(TABBABLE) &&
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      element.closest('[inert]') === null &&
      element.checkVisibility({ visibilityProperty: true }),
  );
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
