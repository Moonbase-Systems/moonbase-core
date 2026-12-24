import { describe, expect, it } from 'vitest';

import { resolveTheme, toThemePreference } from '../theme';

describe('theme', () => {
  it('keeps a known preference and gives dark for anything else', () => {
    expect(toThemePreference('light')).toBe('light');
    expect(toThemePreference('system')).toBe('system');
    expect(toThemePreference('blue')).toBe('dark');
    expect(toThemePreference(null)).toBe('dark');
  });

  it('asks the system only when the preference says so', () => {
    expect(resolveTheme('system', true)).toBe('light');
    expect(resolveTheme('system', false)).toBe('dark');
    expect(resolveTheme('dark', true)).toBe('dark');
    expect(resolveTheme('light', false)).toBe('light');
  });
});
