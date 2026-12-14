import { cn } from '@/lib/utils';
import styles from './LoadingBar.module.css';

// ----------------------------------------------------------------------

export interface LoadingBarProps {
  /** Classes applied to the wrapper. */
  className?: string;
  /** Optional text to display above the bar. */
  text?: string;
}

/**
 * Indeterminate horizontal loading indicator with an accessible status
 * announcement.
 */
export function LoadingBar({ className, text }: LoadingBarProps) {
  return (
    <div
      aria-label={text ? undefined : 'Loading'}
      className={cn('space-y-2', className)}
      role="status"
    >
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn('h-full rounded-full bg-muted-foreground', styles.bar)} />
      </div>
    </div>
  );
}
