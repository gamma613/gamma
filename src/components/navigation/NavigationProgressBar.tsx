'use client';

import { cn } from '@/lib/utils';
import { useNavigationProgress } from './NavigationProgressProvider';

// ----------------------------------------------------------------------

export function NavigationProgressBar({ className }: { className?: string }) {
  const { progress, visible } = useNavigationProgress();

  return (
    <div
      role="progressbar"
      aria-label="Page navigation progress"
      aria-hidden={!visible}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
        className
      )}
    >
      <div
        className="h-full bg-highlight shadow-[0_0_8px_var(--highlight)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
