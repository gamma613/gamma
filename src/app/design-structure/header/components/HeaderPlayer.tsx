'use client';

import {
  AppLink,
  PingPong,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  usePageCollapse,
} from '@/components';
import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { ROUTES } from '@/lib/routes';
import {
  formatFavouriteCount,
  useTrackFavourite,
  useTrackFavouriteCount,
} from '@/modules/favourites';
import {
  NextButton,
  Player,
  PlayToggleButton,
  PreviousButton,
  SeekBar,
  TrackArt,
  TrackDuration,
  TrackPosition,
  TrackTitleArtist,
  VolumePopover,
} from '@/modules/player';
import { usePlayerMain } from '@/modules/player/context/usePlayerMain';

// ----------------------------------------------------------------------

export function HeaderPlayer() {
  const { track } = usePlayerMain();
  const { setCollapsed } = usePageCollapse();
  const favourite = useTrackFavourite(track?.slug ?? null);
  const favouriteCount = useTrackFavouriteCount(track?.slug ?? null);

  if (!track) return null;
  const trackHref = ROUTES.music(track.slug).root;
  const trackLinkAriaLabel = `Open page for ${track.title}`;
  const trackLinkCallback = () => setCollapsed(false);
  const favouriteCountTooltip =
    favouriteCount.count === null ? '...' : formatFavouriteCount(favouriteCount.count);
  const handleFavouriteToggle = async () => {
    const wasFavourite = favourite.isFavourite;
    if (await favourite.toggle()) {
      favouriteCount.adjustCount(wasFavourite ? -1 : 1);
    }
  };

  const trackTitleMarquee = (
    <PingPong
      speed={30}
      pause={1000}
      className="text-foreground text-xs/4 xs:text-sm/4 sm:text-md/4"
    >
      <TrackTitleArtist />
    </PingPong>
  );

  return (
    <div aria-label="Now playing" role="Region">
      {/* Embed the player (hidden) */}
      <div aria-hidden="true" className="hidden">
        <Player />
      </div>

      {/* Toolbar */}
      <div
        role="toolbar"
        aria-label="Media controls"
        className="flex flex-row items-center gap-1 xs:gap-2 sm:gap-3 md:gap-4"
      >
        {/* Prev (sm:up) */}
        <PreviousButton className="h-11 w-11 hidden sm:block" variant="ghost" />
        {/* Play toggle */}
        <PlayToggleButton className="h-11 w-11" pulseWhenPaused />
        {/* Next (sm:up) */}
        <NextButton className="h-11 w-11 hidden sm:block" variant="ghost" />
        {/* Volume popover (sm:up) */}
        <VolumePopover
          buttonProps={{
            className: 'h-11 w-11',
          }}
          className="hidden sm:block"
        />
        {/* Art (xs:up) */}
        {trackHref ? (
          <AppLink
            href={trackHref}
            onClick={trackLinkCallback}
            className="hidden xs:block shrink-0"
            aria-label={trackLinkAriaLabel}
          >
            <TrackArt width={44} height={44} />
          </AppLink>
        ) : (
          <TrackArt width={44} height={44} className="hidden xs:block" />
        )}
        {/* Track info: shrinkable container */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="shrink min-w-0">
            {/* PingPong scrolls single line, constrained by parent width */}
            {trackHref ? (
              <AppLink
                href={trackHref}
                onClick={trackLinkCallback}
                className="block min-w-0 hover:underline"
                aria-label={trackLinkAriaLabel}
              >
                {trackTitleMarquee}
              </AppLink>
            ) : (
              <>{trackTitleMarquee}</>
            )}
          </div>

          {/* Track position and duration */}
          <div className="flex items-center gap-2 pt-1 text-foreground text-xs">
            <TrackPosition />
            <span className="text-muted-foreground">/</span>
            <TrackDuration />
          </div>
        </div>

        {/* Favourite (screens wider than 370px) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <FavoriteButton
              key={track.slug}
              className="hidden min-[371px]:inline-flex h-11 shrink-0 whitespace-nowrap"
              iconSize="lg"
              isFavourite={favourite.isFavourite}
              isLoading={favourite.isLoading}
              onToggle={handleFavouriteToggle}
              pending={favourite.isPending}
            />
          </TooltipTrigger>
          <TooltipContent side="top">
            {favouriteCount.error ? 'Favourites unavailable' : favouriteCountTooltip}
          </TooltipContent>
        </Tooltip>

        {/* Seek bar - sits overtop of the header */}
        <SeekBar className="fixed inset-x-0 bottom-(--header-height) z-31" />
      </div>
    </div>
  );
}
