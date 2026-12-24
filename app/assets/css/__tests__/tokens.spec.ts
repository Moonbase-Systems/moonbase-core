import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');

/** The tokens of the first block after the selector. */
const block = (selector: string): Record<string, string> => {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--color-([\w-]+):\s*([\d ]+);/g)].map((match) => [match[1], match[2]]));
};

const luminance = (triplet: string): number => {
  const [r, g, b] = triplet.split(' ').map((channel) => {
    const value = Number(channel) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

const THEMES = { dark: block("html[data-theme='dark']"), light: block("html[data-theme='light']") };

const TEXT = ['on-surface', 'on-surface-dim', 'accent', 'warning', 'error'];
const GROUNDS = ['surface', 'surface-container', 'surface-container-high'];
const ON_FILL = [
  ['on-accent', 'accent'],
  ['on-accent', 'accent-dim'],
  ['on-status', 'warning'],
  ['on-status', 'error'],
] as const;

describe('tokens.css', () => {
  it('gives every token a value in both themes', () => {
    expect(Object.keys(THEMES.dark).length).toBeGreaterThan(20);
    expect(Object.keys(THEMES.light)).toEqual(Object.keys(THEMES.dark));
  });

  it('gives the system theme the values of the light theme', () => {
    expect(block("html[data-theme='system']")).toEqual(THEMES.light);
  });

  it.each(['dark', 'light'] as const)('keeps text readable in the %s theme', (name) => {
    const theme = THEMES[name];
    const pairs = [...TEXT.flatMap((text) => GROUNDS.map((ground) => [text, ground] as const)), ...ON_FILL];
    const failing = pairs.filter(([text, ground]) => contrast(theme[text]!, theme[ground]!) < 4.5);
    expect(failing).toEqual([]);
  });
});
