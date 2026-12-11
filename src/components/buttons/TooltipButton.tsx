'use client';

import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type ButtonProps,
  type TooltipContentProps,
  type TooltipProps,
} from '@/components';
import * as React from 'react';

// ----------------------------------------------------------------------

/** Props for a button that displays a tooltip for its label. */
export type TooltipButtonProps = ButtonProps & {
  /** Content rendered inside the button. */
  children: React.ReactNode;
  /** Tooltip text and default accessible name for the button. */
  label: string;
  /** Additional props forwarded to `TooltipContent`. */
  tooltipContentProps?: Omit<TooltipContentProps, 'children'>;
  /** Additional props forwarded to the root `Tooltip`. */
  tooltipProps?: Omit<TooltipProps, 'children'>;
};

/** Renders a button with a tooltip. */
export function TooltipButton({
  children,
  label,
  tooltipContentProps,
  tooltipProps,
  ...buttonProps
}: TooltipButtonProps) {
  return (
    <Tooltip {...tooltipProps}>
      <TooltipTrigger asChild>
        <Button aria-label={label} {...buttonProps}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent {...tooltipContentProps}>{label}</TooltipContent>
    </Tooltip>
  );
}
