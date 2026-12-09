'use client';

import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { AppLink } from '@/components/navigation';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/Tooltip';
import type { Music } from '@/lib/music/allMusicIndex';
import { hasDistinctArtist } from '@/lib/music/hasDistinctArtist';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useTrackFavourite } from '@/modules/favourites/useTrackFavourite';
import {
  formatFavouriteCount,
  useTrackFavouriteCount,
} from '@/modules/favourites/useTrackFavouriteCount';
import { PlayInPlayerButton } from '@/modules/player';
import Image from 'next/image';
import { GenreList } from './GenreList';
import { MusicMetadata } from './MusicMetadata';

// ----------------------------------------------------------------------

export type MusicTileProps = {
  className?: string;
  expandedGenres?: boolean;
  expandedType?: boolean;
  item: Music;
};

export function MusicTile({
  className,
  expandedGenres = false,
  expandedType = false,
  item,
}: MusicTileProps) {
  const { artist, bpm, date, durationSeconds, genres, slug, tags, title, type } = item;
  const href = ROUTES.music(slug).root;
  const coverSrc = ROUTES.music(slug).art('cover');
  const mixType = type === 'mix' ? item.mixType : null;
  const showArtist = hasDistinctArtist(artist);
  const visibleGenres = (genres ?? []).filter(Boolean);
  const visibleTags = (tags ?? []).filter(Boolean);
  const favourite = useTrackFavourite(slug);
  const favouriteCount = useTrackFavouriteCount(slug);
  const favouriteCountLabel =
    !favouriteCount.isLoading && favouriteCount.count !== null && favouriteCount.count > 0
      ? formatFavouriteCount(favouriteCount.count)
      : undefined;

  return (
    <article
      id={`music-tile-${slug}`}
      data-slug={slug}
      className={cn(
        'group/tile flex h-full flex-col rounded-xl bg-card/60 hover:bg-card/90 border border-border/40 hover:border-border/80 transition-all duration-200 p-2.5 sm:p-3 shadow-xs hover:shadow-md',
        className
      )}
    >
      {/* Cover artwork */}
      <AppLink
        href={href}
        className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted/30 block focus-visible:outline-2 focus-visible:outline-primary border border-border/30 transition-transform duration-150 active:scale-[0.985]"
        aria-label={`View ${title}`}
      >
        <Image
          src={coverSrc}
          alt={`Artwork for ${title}`}
          unoptimized
          width={400}
          height={400}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 240px"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover/tile:scale-105"
        />
      </AppLink>

      {/* Metadata below cover */}
      <div className="mt-2.5 sm:mt-3 min-w-0 flex-1 text-xs sm:text-sm md:text-md text-muted-foreground">
        {/* Title and artist */}
        <AppLink
          href={href}
          className="block min-w-0 group/title focus-visible:outline-2 focus-visible:outline-primary rounded-xs active:opacity-75 transition-opacity"
        >
          <h3 className="font-semibold text-foreground text-xs sm:text-sm leading-snug line-clamp-2 group-hover/title:underline">
            {title}
            {showArtist ? ` - ${artist}` : ''}
          </h3>
        </AppLink>

        {/* General metadata */}
        <div className="mt-1">
          <MusicMetadata
            bpm={bpm}
            date={date}
            dateFormat="full"
            durationSeconds={durationSeconds}
            expandedType={expandedType}
            mixType={mixType}
            type={type}
          />
        </div>

        {/* Genres */}
        {visibleGenres.length > 0 && (
          <div className="mt-1 whitespace-normal break-words">
            <GenreList genres={visibleGenres} layout={expandedGenres ? 'expanded' : 'inline'} />
          </div>
        )}

        {/* Tags */}
        {visibleTags.length > 0 && (
          <div className="mt-1 whitespace-normal break-words">{visibleTags.join(', ')}</div>
        )}
      </div>

      {/* Buttons */}
      <div className="mt-2 flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <FavoriteButton
              size="md"
              iconSize="md"
              variant="outline"
              className="shrink-0"
              actionLabel={favourite.actionLabel}
              isFavourite={favourite.isFavourite}
              isLoading={favourite.isLoading}
              isBusy={favourite.isRefreshing || favourite.isPending}
              label={favouriteCountLabel}
              onToggle={favourite.toggle}
            />
          </TooltipTrigger>
          <TooltipContent side="top">{favourite.actionLabel}</TooltipContent>
        </Tooltip>

        {/* Play button */}
        <PlayInPlayerButton
          slug={slug}
          progressShape="none"
          className="min-w-0 flex-1 rounded-lg shadow-xs hover:brightness-110 transition"
        />
      </div>
    </article>
  );
}
