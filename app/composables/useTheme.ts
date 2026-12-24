import { useMediaQuery } from '@vueuse/core';

import { resolveTheme, type ThemePreference, toThemePreference } from '../utils/theme';

const COOKIE_NAME = 'moonbase-theme';
const COOKIE_MAX_AGE_S = 60 * 60 * 24 * 365;

/** The colour theme of the app. The choice is one for the whole app and survives in a cookie. */
export function useTheme() {
  const cookie = useCookie<string | null>(COOKIE_NAME, {
    maxAge: COOKIE_MAX_AGE_S,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  });
  const state = useState<ThemePreference>(COOKIE_NAME, () => toThemePreference(cookie.value));

  // Another tab changed it.
  watch(cookie, (value) => {
    state.value = toThemePreference(value);
  });

  const preference = computed({
    get: () => state.value,
    set: (value: ThemePreference) => {
      state.value = value;
      cookie.value = value;
    },
  });

  const systemIsLight = useMediaQuery('(prefers-color-scheme: light)');
  /** For code that cannot use CSS (canvas, WebGL). On the server `system` counts as dark. */
  const theme = computed(() => resolveTheme(preference.value, systemIsLight.value));

  return { preference, theme };
}

/** Puts the choice on `<html>`. Call once, in `app.vue`. */
export function useThemeHead() {
  const { preference } = useTheme();
  useHead({ htmlAttrs: { 'data-theme': preference } });
}
