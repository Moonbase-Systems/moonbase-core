# Design Tokens - moonbase-core

## Purpose

This document defines how to work with design tokens in `moonbase-core`.

Tokens are the single source of truth for shared visual values used by Moonbase UI primitives and consumer applications.

---

## Source of Truth

- The design source is the **Moonbase Studio Design System** (claude.ai artifact, direction "Orbit", `tokens.json` v2). It is shared with the Moonbase Commander 7" screen (`electronics/moonbase-commander/docs/screen-7.md`, section 2). Change values there first, then mirror them here.
- Core token definitions are stored in `app/assets/css/tokens.css` (themes `dark` and `light`; `accent` = signal, `surface-container` = panel, `surface-container-high` = raised, `line`).
- Tailwind token mapping and scale extensions are configured in `tailwind.config.ts` (Space Grotesk / Space Mono / Lalezar, Orbit type scale, radius 0, size tokens `bar`, `control`, `row`, `bracket`, `key`).
- Extra Tailwind behavior can be added in `tailwind/plugins/*` (for example root font sizing).

---

## Themes

- `data-theme` on `<html>` picks the theme: `dark` (default), `light` or `system` (follows `prefers-color-scheme`, in CSS alone, so nothing flashes on load).
- `useTheme()` (`app/composables/useTheme.ts`) holds the choice in the `moonbase-theme` cookie, so the server already renders the right theme. An app that offers the choice calls `useThemeHead()` once in `app.vue`. An app that does not stays dark.
- `.theme-dark` / `.theme-light` on an element set the theme of that part only, for example the picture of the broadcast. Add `text-on-surface` next to it, because `color` is inherited as a value.
- Code that draws on a canvas or in WebGL reads the tokens with `getComputedStyle` and draws again when `useTheme().theme` changes.
- A new colour token needs a value in both themes. `app/assets/css/__tests__/tokens.spec.ts` checks that, and the text contrast (4.5:1).

---

## Token Usage Rules

- Prefer semantic token names over raw visual names.
- Use tokens through Tailwind utility classes whenever possible.
- Avoid hardcoded values in components if an equivalent token exists.
- Keep tokens reusable across features and applications.

---

## Introducing New Tokens

Add a new token only when:

- the value is reused or expected to be reused,
- existing token set cannot express the need,
- the token name can be semantic and stable.

When adding a token:

1. Define/update it in `tokens.css`.
2. Map it in Tailwind config if needed for class usage.
3. Use it in component styles.
4. Validate it in `sandbox/` preview.

---

## Naming Guidance

- Prefer purpose-driven names (example pattern: `surface`, `on-surface`, `accent`).
- Avoid names tied to one feature or one page.
- Keep naming consistent with existing token vocabulary.

---

## What to Avoid

- Do not create one-off tokens for a single temporary use.
- Do not hardcode pixel/rem values in shared components when scale tokens exist.
- Do not bypass tokens by introducing inline style values in primitives.
- Do not rename/remove existing tokens casually; this can break consuming apps.
