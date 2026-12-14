'use client';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/Tooltip';
import { faMasksTheater } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

// ----------------------------------------------------------------------

/** A genre name, optionally mapped to its associated subgenres. */
export type MusicGenre = string | Record<string, string[]>;

/** Props for rendering a track's genres and any associated subgenres. */
interface GenreListProps {
  /** Additional classes applied to the accessible genre group. */
  className?: string;
  /** Genre names or mappings of genre names to subgenres. */
  genres?: MusicGenre[] | null;
  /** Controls how subgenres appear. */
  layout?: 'inline' | 'expanded' | 'stacked';
  /** Shows a decorative genre icon with a sighted-user tooltip. */
  showIcon?: boolean;
}

/** Renders genre names and subgenres as a labelled metadata group. */
export function GenreList({ className, genres, layout = 'inline', showIcon }: GenreListProps) {
  if (!genres || genres.length === 0) return null;

  return (
    <span role="group" aria-label="Genres" className={className}>
      {showIcon && (
        <Tooltip>
          <TooltipTrigger asChild>
            <FontAwesomeIcon aria-hidden="true" icon={faMasksTheater} className="pr-1" />
          </TooltipTrigger>
          <TooltipContent>Genres</TooltipContent>
        </Tooltip>
      )}
      {genres.map((genre, index) => {
        const mapping = typeof genre === 'string' ? null : Object.entries(genre)[0];
        const name = typeof genre === 'string' ? genre : (mapping?.[0] ?? '');
        const subgenres = mapping?.[1] ?? [];

        let genreContent: React.ReactNode = name;
        if (layout === 'stacked' || layout === 'expanded') {
          genreContent = (
            <>
              {name}
              {subgenres.length > 0 ? ` (${subgenres.join(', ')})` : null}
            </>
          );
        } else if (subgenres.length > 0) {
          genreContent = <GenreTooltip name={name} subgenres={subgenres} />;
        }

        return (
          <span key={`${name}-${index}`} className={layout === 'stacked' ? 'block' : undefined}>
            {layout !== 'stacked' && index > 0 ? ', ' : null}
            {genreContent}
          </span>
        );
      })}
    </span>
  );
}

/** Shows a genre's subgenres in a tooltip and accessible button label. */
function GenreTooltip({ name, subgenres }: { name: string; subgenres: string[] }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          aria-label={`${name}, subgenres: ${subgenres.join(', ')}`}
          className="underline decoration-dotted underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary rounded-xs"
          type="button"
        >
          {name}
        </button>
      </TooltipTrigger>
      <TooltipContent>{subgenres.join(', ')}</TooltipContent>
    </Tooltip>
  );
}
