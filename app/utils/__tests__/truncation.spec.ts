import { describe, expect, it } from 'vitest';

import { isCut } from '../truncation';

describe('isCut', () => {
  it('leaves a text that fits', () => {
    expect(isCut({ scrollWidth: 100, clientWidth: 100, text: 99.6, room: 100 })).toBe(false);
  });

  it('finds a text wider than its element', () => {
    expect(isCut({ scrollWidth: 180, clientWidth: 100, text: 180, room: 100 })).toBe(true);
  });

  it('finds a text that lacks less than a pixel', () => {
    expect(isCut({ scrollWidth: 100, clientWidth: 100, text: 100.3, room: 100 })).toBe(true);
  });

  it('takes a rounding difference for a text that fits', () => {
    expect(isCut({ scrollWidth: 100, clientWidth: 100, text: 100.01, room: 100 })).toBe(false);
  });

  it('leaves an element that is not displayed', () => {
    expect(isCut({ scrollWidth: 0, clientWidth: 0, text: 0, room: 0 })).toBe(false);
  });
});
