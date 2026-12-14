import { cn } from '@/lib/utils';
import type { HTMLAttributes, ReactNode } from 'react';
import { HEADING_GUTTER_BOTTOM_STYLES, HEADING_LEVEL_STYLES } from './styles';

/** Supported semantic heading levels. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Props for the semantic heading primitive. */
export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Content rendered at the selected heading level. */
  children?: ReactNode;
  /** Adds the default bottom margin for the selected level. */
  gutterBottom?: boolean;
  /** Required semantic level, rendered as the matching h1 through h6 tag. */
  level: HeadingLevel;
  /** Content placed before the heading text. */
  startAdornment?: ReactNode;
  /** Content placed after the heading text. */
  endAdornment?: ReactNode;
}

/** Renders a semantic h1 through h6 with overridable default styling. */
export function Heading({
  children,
  className,
  endAdornment,
  gutterBottom = false,
  level,
  startAdornment,
  ...props
}: HeadingProps) {
  const HeadingTag = `h${level}` as const;

  return (
    <HeadingTag
      data-slot={`h${level}`}
      className={cn(
        HEADING_LEVEL_STYLES[level],
        gutterBottom && HEADING_GUTTER_BOTTOM_STYLES[level],
        className
      )}
      {...props}
    >
      {startAdornment !== null && startAdornment !== undefined && (
        <span className="mr-2 inline-flex align-middle">{startAdornment}</span>
      )}
      {children}
      {endAdornment !== null && endAdornment !== undefined && (
        <span className="ml-2 inline-flex align-middle">{endAdornment}</span>
      )}
    </HeadingTag>
  );
}
