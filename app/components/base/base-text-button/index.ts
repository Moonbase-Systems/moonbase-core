import type { ClassValue } from 'clsx';

export interface BaseTextButtonProps {
  text: string;
  active?: boolean;
  disabled?: boolean;
  /** `signal`: always green, for the answer that confirms. Unlike `active` it says nothing to a screen reader. */
  tone?: 'signal';
  type?: 'button' | 'submit' | 'reset';
  class?: ClassValue;
}

export { default as BaseTextButton } from './BaseTextButton.vue';
