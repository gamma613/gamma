import { cn } from '@/lib/utils';
import styles from './LoadingBar.module.css';

// ----------------------------------------------------------------------

export function LoadingBar({ text, className }: { text?: string; className?: string }) {
  const textA11y = text ?? 'Loading';

  return (
    <div aria-label={textA11y} className={cn('space-y-2', className)} role="status">
      {text ? <p className="text-sm text-muted-foreground">{text}</p> : null}
      <div
        aria-label={textA11y}
        aria-valuetext={textA11y}
        className="h-1 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
      >
        <div className={cn('h-full rounded-full bg-muted-foreground', styles.bar)} />
      </div>
    </div>
  );
}
