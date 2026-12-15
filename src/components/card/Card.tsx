import { cn } from '@/lib/utils';
import * as React from 'react';
import styles from './Card.module.css';

// ----------------------------------------------------------------------

/** Provides the shared surface and layout for a card and its sections. */
export function Card({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        'group/card overflow-hidden rounded-xl bg-card text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10',
        styles.card,
        className
      )}
      {...props}
    />
  );
}
