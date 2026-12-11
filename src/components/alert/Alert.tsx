import { cn } from '@/lib/utils';
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { HTMLAttributes, ReactNode } from 'react';

export type AlertSeverity = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional action element rendered on the right (e.g., dismiss button). */
  action?: ReactNode;
  /** Controls the border, tint, and default icon. Defaults to 'info'. */
  severity?: AlertSeverity;
}

const severityStyles: Record<
  AlertSeverity,
  { container: string; icon: typeof faCircleInfo; iconClass: string }
> = {
  error: {
    container: 'border-destructive/50 bg-destructive/10 text-foreground',
    icon: faCircleExclamation,
    iconClass: 'text-destructive',
  },
  info: {
    container: 'border-border bg-muted/50 text-foreground',
    icon: faCircleInfo,
    iconClass: 'text-muted-foreground',
  },
  success: {
    container: 'border-emerald-500/40 bg-emerald-500/10 text-foreground',
    icon: faCircleCheck,
    iconClass: 'text-emerald-400',
  },
  warning: {
    container: 'border-amber-500/40 bg-amber-500/10 text-foreground',
    icon: faTriangleExclamation,
    iconClass: 'text-amber-400',
  },
};

/** Inline status banner modelled after shadcn/ui Alert with MUI severity presets. */
export function Alert({ action, children, className, severity = 'info', ...props }: AlertProps) {
  const { container, icon, iconClass } = severityStyles[severity];

  return (
    <div
      role="alert"
      className={cn(
        'relative flex items-start gap-3 rounded-lg border px-3.5 py-3 text-sm',
        container,
        className
      )}
      {...props}
    >
      <FontAwesomeIcon
        aria-hidden="true"
        className={cn('mt-0.5 size-4 shrink-0', iconClass)}
        icon={icon}
      />
      <div className="min-w-0 flex-1 space-y-1">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
