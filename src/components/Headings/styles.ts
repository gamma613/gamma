import type { HeadingLevel } from './Heading';

/** Default visual styles for each semantic heading level. */
export const HEADING_LEVEL_STYLES: Record<HeadingLevel, string> = {
  1: 'scroll-m-20 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl',
  2: 'scroll-m-20 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl',
  3: 'scroll-m-20 text-xl font-semibold leading-tight tracking-tight sm:text-2xl',
  4: 'scroll-m-20 text-lg font-semibold leading-tight tracking-tight sm:text-xl',
  5: 'scroll-m-20 text-base font-semibold leading-tight tracking-tight sm:text-lg',
  6: 'scroll-m-20 text-sm font-semibold leading-tight tracking-tight text-muted-foreground sm:text-base',
};

/** Optional default bottom margins for each semantic heading level. */
export const HEADING_GUTTER_BOTTOM_STYLES: Record<HeadingLevel, string> = {
  1: 'mb-6',
  2: 'mb-4',
  3: 'mb-3',
  4: 'mb-2',
  5: 'mb-2',
  6: 'mb-2',
};
