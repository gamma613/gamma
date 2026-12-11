import type { ButtonProps } from '@/components/buttons/Button';
import type { IconSize } from '../types';

// ----------------------------------------------------------------------

/** Fixed Tailwind dimensions for each shared icon-size preset. */
const iconClassNameBySize = {
  xs: '!size-2',
  sm: '!size-3',
  md: '!size-4',
  lg: '!size-5',
  xl: '!size-6',
} satisfies Record<IconSize, string>;

/** Suggested icon preset for each Button size variant. */
const iconSizeByButtonSize = {
  xs: 'xs',
  lg: 'lg',
  md: 'md',
  sm: 'sm',
  'icon-xs': 'xs',
  'icon-sm': 'sm',
  'icon-md': 'md',
  'icon-lg': 'lg',
} satisfies Record<NonNullable<ButtonProps['size']>, IconSize>;

/** Returns the fixed Tailwind size class for an icon preset. */
export function iconClassNameForSize(size: IconSize): string {
  return iconClassNameBySize[size];
}

/** Suggests an icon preset that matches the Button's default icon dimensions. */
export function iconSizeForButtonSize(size: NonNullable<ButtonProps['size']>): IconSize {
  return iconSizeByButtonSize[size];
}
