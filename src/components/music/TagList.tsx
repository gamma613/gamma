'use client';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/Tooltip';
import { faTags } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

// ----------------------------------------------------------------------

/** Props for rendering a track's genres and any associated subgenres. */
interface GenreListProps {
  /** Additional classes applied to the accessible genre group. */
  className?: string;
  /** Shows a decorative genre icon with a sighted-user tooltip. */
  showIcon?: boolean;
  /** Tag items. */
  tags?: string[] | null;
}

/** Renders tag items as a labelled metadata group. */
export function TagList({ className, showIcon, tags }: GenreListProps) {
  if (!tags || tags.length === 0) return null;

  return (
    <span role="group" aria-label="Tags" className={className}>
      {showIcon && (
        <Tooltip>
          <TooltipTrigger asChild>
            <FontAwesomeIcon aria-hidden="true" icon={faTags} className="pr-1" />
          </TooltipTrigger>
          <TooltipContent>Tags</TooltipContent>
        </Tooltip>
      )}
      {tags.join(', ')}
    </span>
  );
}
