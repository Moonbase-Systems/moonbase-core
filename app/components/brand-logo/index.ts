import { cva, type VariantProps } from 'class-variance-authority';

export type BrandLogoSize = 'small' | 'default' | 'large';

export interface BrandLogoProps {
  size?: BrandLogoSize;
  /** Accessible name. The wordmark itself is always set in capitals. */
  label?: string;
  /** Product descriptor after the wordmark, e.g. "Studio". */
  product?: string;
}

/** Signet, gap and descriptor are sized in em, so the lockup keeps its proportions at every size. */
export const brandLogoVariants = cva(
  'inline-flex items-center gap-[0.43em] whitespace-nowrap font-brand leading-none',
  {
    variants: {
      size: {
        small: 'text-[2.1rem]',
        default: 'text-brand-logo leading-none',
        large: 'text-[5.6rem]',
      },
    },
  },
);

export type BrandLogoVariants = VariantProps<typeof brandLogoVariants>;

export { default as BrandLogo } from './BrandLogo.vue';
