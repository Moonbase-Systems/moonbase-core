import { describe, expect, it } from 'vitest';

import { tourCardKeyAction } from '../tour-card-keys';

const press = (key: string, held: 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey' | null = null) => ({
  key,
  altKey: held === 'altKey',
  ctrlKey: held === 'ctrlKey',
  metaKey: held === 'metaKey',
  shiftKey: held === 'shiftKey',
});

describe('tourCardKeyAction', () => {
  it('goes through the steps with the arrows', () => {
    expect(tourCardKeyAction(press('ArrowRight'), false)).toBe('primary');
    expect(tourCardKeyAction(press('ArrowLeft'), false)).toBe('secondary');
  });

  it('leaves the arrows to the content of the step', () => {
    expect(tourCardKeyAction(press('ArrowRight'), true)).toBeNull();
    expect(tourCardKeyAction(press('ArrowLeft'), true)).toBeNull();
  });

  it('closes with Escape from anywhere on the card', () => {
    expect(tourCardKeyAction(press('Escape'), false)).toBe('close');
    expect(tourCardKeyAction(press('Escape'), true)).toBe('close');
  });

  it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const)('leaves an arrow with %s alone', (held) => {
    expect(tourCardKeyAction(press('ArrowRight', held), false)).toBeNull();
  });

  it('takes no other key', () => {
    expect(tourCardKeyAction(press('Enter'), false)).toBeNull();
    expect(tourCardKeyAction(press('ArrowDown'), false)).toBeNull();
  });
});
