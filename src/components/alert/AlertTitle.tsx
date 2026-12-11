import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

/** Bold heading line inside an Alert. */
export function AlertTitle({ children, className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5 className={cn('font-medium leading-none tracking-tight', className)} {...props}>
      {children}
    </h5>
  );
}
