import { describe, expect, it } from 'vitest';

import { loopStops, nextInFocusLoop } from '../focus-loop';

const card = ['steps', 'next', 'back', 'skip'];
const target = ['field', 'button'];

describe('nextInFocusLoop', () => {
  it('keeps the focus in a single part', () => {
    expect(nextInFocusLoop([card], 'skip', false)).toBe('steps');
    expect(nextInFocusLoop([card], 'steps', true)).toBe('skip');
  });

  it('goes from the card to the target and back', () => {
    expect(nextInFocusLoop([card, target], 'skip', false)).toBe('field');
    expect(nextInFocusLoop([card, target], 'button', false)).toBe('steps');
    expect(nextInFocusLoop([card, target], 'field', true)).toBe('skip');
    expect(nextInFocusLoop([card, target], 'steps', true)).toBe('button');
  });

  it('leaves the way inside a part to the browser', () => {
    expect(nextInFocusLoop([card, target], 'next', false)).toBeNull();
    expect(nextInFocusLoop([card, target], 'button', true)).toBeNull();
  });

  it('comes back to the loop from anywhere else', () => {
    expect(nextInFocusLoop([card, target], 'elsewhere', false)).toBe('steps');
    expect(nextInFocusLoop([card, target], null, true)).toBe('button');
  });

  it('passes over a part with nothing to focus', () => {
    expect(nextInFocusLoop([card, []], 'skip', false)).toBe('steps');
    expect(nextInFocusLoop([[], target], 'button', false)).toBe('field');
    expect(nextInFocusLoop([[], []], null, false)).toBeNull();
  });
});

describe('loopStops', () => {
  const page = ['menu', 'first', 'second', 'third'];
  const isBefore = (a: string, b: string) => page.indexOf(a) < page.indexOf(b);

  it('takes the elements Tab stops at', () => {
    expect(loopStops(['first', 'third'], null, isBefore, page)).toEqual(['first', 'third']);
    expect(loopStops(['first', 'third'], 'third', isBefore, page)).toEqual(['first', 'third']);
  });

  it('adds the active element in its place', () => {
    expect(loopStops(['first', 'third'], 'second', isBefore)).toEqual(['first', 'second', 'third']);
    expect(loopStops(['first', 'second'], 'third', isBefore)).toEqual(['first', 'second', 'third']);
  });

  it('stops at the first element that can take the focus when Tab stops at none', () => {
    expect(loopStops([], null, isBefore, page)).toEqual(['menu']);
  });

  it('leaves such a part from the element that has the focus, both ways', () => {
    const menu = loopStops([], 'second', isBefore, page);
    expect(menu).toEqual(['second']);
    expect(nextInFocusLoop([card, menu], 'second', false)).toBe('steps');
    expect(nextInFocusLoop([card, menu], 'second', true)).toBe('skip');
  });

  it('is empty when nothing can take the focus', () => {
    expect(loopStops([], null, isBefore)).toEqual([]);
    expect(loopStops([], null, isBefore, [])).toEqual([]);
  });
});
