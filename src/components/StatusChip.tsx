import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export type StatusChipVariant = 'success' | 'error' | 'warning' | 'info';

const variantClassName: Record<StatusChipVariant, string> = {
  success: 'bg-green-500/15 text-green-700 dark:text-green-400',
  error: 'bg-red-500/15 text-red-700 dark:text-red-400',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  info: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
};

export function StatusChip({
  children,
  className,
  variant,
}: {
  children: ReactNode;
  className?: string;
  variant: StatusChipVariant;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        variantClassName[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
