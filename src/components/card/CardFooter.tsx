import { cn } from '@/lib/utils';
import * as React from 'react';
import { cardPadding } from './styles';

/** Displays a card's footer area with the standard card padding. */
export function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center rounded-b-xl', cardPadding, className)}
      {...props}
    />
  );
}
