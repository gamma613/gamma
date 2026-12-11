import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
import type { ReactElement } from 'react';

/** Shared fixed icon sizes used across Font Awesome and custom SVG icons. */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Arbitrary HTML `data-*` attributes valid on both SVG elements and DOM wrappers. */
export type DataAttributes = {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

/** Shared props supported across both Font Awesome and custom SVG icons. */
export type IconProps = DataAttributes & {
  /** Additional classes applied to the icon. */
  className?: string;
  /** Fixed shared size preset. */
  size?: IconSize;
};

/** Font Awesome-only props (e.g. `spin`, `beat`, `rotation`); ignored for custom React elements. */
export type FontAwesomeProps = Omit<
  FontAwesomeIconProps,
  'aria-hidden' | 'className' | 'icon' | 'size'
>;

/** Font Awesome icon data or a custom React element that accepts `className` and `data-*` attributes. */
export type IconSource = IconProp | ReactElement<IconProps>;
