export const THEME_PREFERENCES = ['dark', 'light', 'system'] as const;

/** What the person picked. `system` follows the browser. */
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** What is on the screen. */
export type Theme = 'dark' | 'light';

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'dark';

/** The cookie can hold anything: an unknown value gives the default. */
export const toThemePreference = (value: unknown): ThemePreference =>
  THEME_PREFERENCES.find((preference) => preference === value) ?? DEFAULT_THEME_PREFERENCE;

export const resolveTheme = (preference: ThemePreference, systemIsLight: boolean): Theme => {
  if (preference === 'system') {
    return systemIsLight ? 'light' : 'dark';
  }
  return preference;
};
