import { cn } from '@/lib/utils';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon, type FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
import { cloneElement, isValidElement, type ReactElement } from 'react';

// ----------------------------------------------------------------------

/** Font Awesome icon data or a custom React SVG/icon element. */
export type IconSource = IconProp | ReactElement<{ className?: string }>;

/** Props for rendering a Font Awesome icon or a custom icon element. */
export interface IconRendererProps {
  /** Classes applied to the icon or its custom-element wrapper. */
  className?: string;
  /** Additional Font Awesome rendering props; ignored for custom elements. */
  fontAwesomeProps?: Omit<FontAwesomeIconProps, 'className' | 'icon'>;
  /** Icon data or custom icon element to render. */
  icon: IconSource;
}

/** Renders either Font Awesome icon data or a custom React icon element. */
export function IconRenderer({ className, fontAwesomeProps, icon }: IconRendererProps) {
  if (isValidElement<{ className?: string }>(icon)) {
    return (
      <span aria-hidden="true" className={cn('inline-flex shrink-0', className)}>
        {cloneElement(icon, { className: cn(icon.props.className, 'size-full') })}
      </span>
    );
  }

  return (
    <FontAwesomeIcon aria-hidden="true" className={className} icon={icon} {...fontAwesomeProps} />
  );
}
