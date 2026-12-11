import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

/** Supporting body text inside an Alert. */
export function AlertDescription({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('text-xs leading-relaxed text-muted-foreground', className)} {...props}>
      {children}
    </div>
  );
}
