import { Button } from '@/components';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

// ----------------------------------------------------------------------

type MusicResultsCountProps = {
  filteredCount: number;
  totalCount: number;
  isFiltered: boolean;
  onClear: () => void;
} & Pick<ComponentProps<'p'>, 'className'>;

export function MusicResultsCount({
  filteredCount,
  totalCount,
  isFiltered,
  onClear,
  className,
}: MusicResultsCountProps) {
  return (
    <div
      className={cn('flex items-center gap-4 text-sm text-muted-foreground', className)}
      role="status"
    >
      {isFiltered ? (
        <>
          <span>
            {filteredCount} {filteredCount === 1 ? 'result' : 'results'} / {totalCount} items
          </span>
          <Button onClick={onClear} size="sm">
            Clear filters
          </Button>
        </>
      ) : (
        <span>{totalCount} items</span>
      )}
    </div>
  );
}
