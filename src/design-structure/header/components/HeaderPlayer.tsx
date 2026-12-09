'use client';

import {
  AppLink,
  PingPong,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  usePageCollapse,
} from '@/components';
import { CommentButton } from '@/components/buttons/CommentButton';
import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { ROUTES } from '@/lib/routes';
import { useCommentsContext } from '@/modules/comments';
import { useTrackFavourite } from '@/modules/favourites';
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
  const { initiateComment } = useCommentsContext();

  if (!track) return null;
  const trackHref = ROUTES.music(track.slug).root;
  const trackLinkAriaLabel = `Open page for ${track.title}`;
  const trackLinkCallback = () => setCollapsed(false);
  const trackTitleMarquee = (
    <PingPong speed={30} pause={1000} className="text-foreground text-xs/4 md:text-sm/4">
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
        className="flex flex-row items-center gap-1 min-[400px]:gap-2 md:gap-4"
      >
        {/* Prev (530px and up) */}
        <PreviousButton className="h-11 w-11 max-[529px]:hidden" variant="ghost" />

        {/* Play toggle */}
        <PlayToggleButton className="h-11 w-11" pulseWhenPaused />

        {/* Next (xs / 475 and up) */}
        <NextButton className="h-11 w-11 max-xs:hidden" variant="ghost" />

        {/* Volume popover (sm:up) */}
        <VolumePopover
          buttonProps={{
            className: 'h-11 w-11',
          }}
          className="hidden sm:block"
        />

        {/* Artwork (400px and up) */}
        {trackHref ? (
          <AppLink
            href={trackHref}
            onClick={trackLinkCallback}
            className="max-[399px]:hidden xs:block shrink-0"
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

        {/* Comment (screens 360px and up) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <CommentButton
              className="max-[359px]:hidden h-11 shrink-0 whitespace-nowrap"
              iconSize="lg"
              actionLabel="Add a comment"
              onComment={() =>
                initiateComment({
                  slug: track.slug,
                  title: track.title,
                  source: 'header',
                })
              }
            />
          </TooltipTrigger>
          <TooltipContent side="top">Add a comment</TooltipContent>
        </Tooltip>

        {/* Favourite (screens 360px and up) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <FavoriteButton
              key={track.slug}
              className="max-[359px]:hidden h-11 shrink-0 whitespace-nowrap"
              iconSize="lg"
              actionLabel={favourite.actionLabel}
              isFavourite={favourite.isFavourite}
              isBusy={favourite.isRefreshing || favourite.isPending}
              isLoading={favourite.isLoading}
              onToggle={favourite.toggle}
            />
          </TooltipTrigger>
          <TooltipContent side="top">{favourite.actionLabel}</TooltipContent>
        </Tooltip>

        {/* Seek bar - sits overtop of the header */}
        <SeekBar className="fixed inset-x-0 bottom-(--header-height) z-31" />
      </div>
    </div>
  );
}
