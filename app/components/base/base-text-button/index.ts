import type { ClassValue } from 'clsx';

export interface BaseTextButtonProps {
  text: string;
  active?: boolean;
  disabled?: boolean;
  /**
   * Always in colour, for the answer that confirms: `signal` is green, `error` is red, for what cannot be undone.
   * Unlike `active` it says nothing to a screen reader.
   */
  tone?: 'signal' | 'error';
  type?: 'button' | 'submit' | 'reset';
  class?: ClassValue;
}

export { default as BaseTextButton } from './BaseTextButton.vue';
