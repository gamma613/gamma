import { cn } from '@/lib/utils';
import * as React from 'react';

/** Displays secondary descriptive text within a card. */
export function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}
