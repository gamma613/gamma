import { cn } from '@/lib/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { cloneElement, isValidElement } from 'react';
import type { FontAwesomeProps, IconProps, IconSize, IconSource } from './types';
import { iconClassNameForSize } from './utils';

// ----------------------------------------------------------------------

/** Props for rendering a Font Awesome icon or a custom icon element. */
export type IconRendererProps = IconProps & {
  /** Font Awesome-specific SVG modifiers; ignored for custom React elements. */
  faProps?: FontAwesomeProps;
  /** Icon data or custom icon element to render. */
  icon: IconSource;
  /** Global icon props forwarded to both Font Awesome and custom icons. */
  iconProps?: IconProps;
};

/** Renders either Font Awesome icon data or a custom React icon element. */
export function IconRenderer({
  className,
  faProps,
  icon,
  iconProps,
  size,
  ...dataAttributes
}: IconRendererProps) {
  const { className: sharedClassName, size: sharedSize, ...sharedDataAttributes } = iconProps ?? {};

  const effectiveSize: IconSize | undefined = size ?? sharedSize;
  const sizeClassName = effectiveSize ? iconClassNameForSize(effectiveSize) : undefined;
  const mergedDataAttributes = { ...sharedDataAttributes, ...dataAttributes };

  if (isValidElement<IconProps>(icon)) {
    return (
      <span
        {...mergedDataAttributes}
        aria-hidden="true"
        className={cn('inline-flex shrink-0', sizeClassName, sharedClassName, className)}
        data-size={effectiveSize}
      >
        {cloneElement(icon, { className: cn(icon.props.className, 'size-full') })}
      </span>
    );
  }

  return (
    <FontAwesomeIcon
      {...faProps}
      {...mergedDataAttributes}
      aria-hidden="true"
      className={cn(sizeClassName, sharedClassName, className)}
      data-size={effectiveSize}
      icon={icon}
    />
  );
}
