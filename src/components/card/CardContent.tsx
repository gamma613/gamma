import { cn } from '@/lib/utils';
import * as React from 'react';
import { cardPadding } from './styles';

/** Displays the main content area with the standard card padding. */
export function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn(cardPadding, className)} {...props} />;
}
