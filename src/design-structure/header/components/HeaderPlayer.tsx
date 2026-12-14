'use client';

import { AppLink, PingPong, usePageCollapse } from '@/components';
import { ROUTES } from '@/lib/routes';
import { CommentIconTooltipButton, useCommentsContext } from '@/modules/comments';
import { TrackFavouriteButton } from '@/modules/favourites';
import {
  Player,
  PlayToggleIconTooltipButton,
  SeekBar,
  SkipNextIconTooltipButton,
  SkipPreviousIconTooltipButton,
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

  // todo: className for buttons to all be same size?

  return (
    <div aria-label="Now playing" role="region">
      {/* Embed the player (hidden) */}
      <div aria-hidden="true" className="hidden">
        <Player />
      </div>

      {/* TODO: move artwork, title, fav, comment out of this group  */}
      {/* Toolbar */}
      <div
        aria-label="Media controls"
        className="flex flex-row items-center gap-1 min-[400px]:gap-2"
        role="group"
      >
        {/* Prev (530px and up) */}
        <SkipPreviousIconTooltipButton className="size-11 max-[529px]:hidden" variant="ghost" />

        {/* Play toggle */}
        <PlayToggleIconTooltipButton className="size-11" iconSize="lg" pulseWhenPaused />

        {/* Next (narrower below 360px) */}
        <SkipNextIconTooltipButton className="size-11 max-[359px]:w-8" variant="ghost" />

        {/* Volume popover (sm:up) */}
        <VolumePopover
          buttonProps={{
            className: 'h-11 w-11',
          }}
          className="hidden sm:block"
        />

        {/* Artwork (440px and up) */}
        <AppLink
          href={trackHref}
          onClick={trackLinkCallback}
          className="max-[439px]:hidden shrink-0"
          aria-label={trackLinkAriaLabel}
        >
          <TrackArt width={44} height={44} />
        </AppLink>

        {/* Track info: shrinkable container */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="shrink min-w-0">
            {/* PingPong scrolls single line, constrained by parent width */}
            <AppLink
              href={trackHref}
              onClick={trackLinkCallback}
              className="block min-w-0 hover:underline"
              aria-label={trackLinkAriaLabel}
            >
              {trackTitleMarquee}
            </AppLink>
          </div>

          {/* Track position and duration */}
          <div className="flex items-center gap-2 pt-1 text-foreground text-xs">
            <TrackPosition />
            <span className="text-muted-foreground">/</span>
            <TrackDuration />
          </div>
        </div>

        {/* Comment (screens 500px and up) */}
        <CommentIconTooltipButton
          className="max-[499px]:hidden size-11 shrink-0 whitespace-nowrap"
          iconSize="lg"
          onClick={() =>
            initiateComment({
              slug: track.slug,
              title: track.title,
              source: 'header',
            })
          }
          variant="ghost"
        />

        {/* Favourite (screens 360px and up) */}
        <TrackFavouriteButton
          slug={track.slug}
          className="max-[359px]:hidden size-11 shrink-0 whitespace-nowrap"
          iconSize="lg"
          variant="ghost"
        />

        {/* Seek bar - sits overtop of the header */}
        <SeekBar className="fixed inset-x-0 bottom-(--header-height) z-31" />
      </div>
    </div>
  );
}
