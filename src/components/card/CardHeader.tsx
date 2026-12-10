import { cn } from '@/lib/utils';
import * as React from 'react';
import { cardPadding } from './styles';

/** Displays a card's heading area with the standard card padding. */
export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]',
        cardPadding,
        className
      )}
      {...props}
    />
  );
}
