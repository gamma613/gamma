'use client';

import { cn } from '@/lib/utils';
import { Popover as PopoverPrimitive } from 'radix-ui';
import * as React from 'react';

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;

/** Props for the shared, styled Radix popover content surface. */
type PopoverContentProps = React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** Render the content in a portal instead of next to the trigger. Defaults to true. */
  portalled?: boolean;
};

// ----------------------------------------------------------------------

function PopoverContent({
  align = 'center',
  className,
  portalled = true,
  sideOffset = 4,
  ...props
}: PopoverContentProps) {
  const content = (
    <PopoverPrimitive.Content
      align={align}
      sideOffset={sideOffset}
      className={cn(
        'z-50 rounded-lg border bg-background/80 text-popover-foreground shadow-md outline-none supports-[backdrop-filter]:backdrop-blur-md',
        className
      )}
      {...props}
    />
  );

  return portalled ? <PopoverPrimitive.Portal>{content}</PopoverPrimitive.Portal> : content;
}

export { Popover, PopoverContent, PopoverTrigger };
export type { PopoverContentProps };
