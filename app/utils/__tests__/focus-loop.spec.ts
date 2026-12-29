import { describe, expect, it } from 'vitest';

import { nextInFocusLoop } from '../focus-loop';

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
