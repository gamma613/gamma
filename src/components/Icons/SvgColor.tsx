import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

type SvgColorSourceProps =
  | {
      src: string;
      svg?: never;
    }
  | {
      src?: never;
      svg: string;
    };

/** Props for a colorable SVG mask supplied by URL or SVG markup. */
export type SvgColorProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & SvgColorSourceProps;

/** Displays an SVG mask colored by the element's current text color. */
export function SvgColor({ className, src, style, svg, ...props }: SvgColorProps) {
  const maskSource = src ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const mask = `url("${maskSource}") no-repeat center / contain`;

  return (
    <span
      aria-hidden="true"
      className={cn('inline-block size-4 shrink-0 bg-current', className)}
      style={{
        mask,
        WebkitMask: mask,
        ...style,
      }}
      {...props}
    />
  );
}
