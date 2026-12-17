'use client';

import {
  AppLink,
  Card,
  CardAction,
  CardContent,
  LoadingBar,
  PopoverMenu,
  TitleArtist,
  type PopoverMenuItem,
} from '@/components';
import { IconTooltipButton } from '@/components/buttons/IconTooltipButton';
import { GenreList } from '@/components/music/GenreList';
import { MusicMetadata } from '@/components/music/MusicMetadata';
import { TagList } from '@/components/music/TagList';
import type { Music } from '@/lib/music/allMusicIndex';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import {
  FavouriteButton,
  FavouriteIcon,
  useTrackFavourite,
  useTrackFavouriteCount,
} from '@/modules/favourites';
import { faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import type React from 'react';
import { useState } from 'react';
import type { PlayerTrackId } from '../../../context/types';

// ----------------------------------------------------------------------

export function MusicRow({
  actions,
  beforeActions,
  item,
  menuItems,
  trackId,
}: {
  actions?: React.ReactNode;
  beforeActions?: React.ReactNode;
  item: Music;
  menuItems?: PopoverMenuItem[];
  trackId: PlayerTrackId;
}) {
  const slug = item.slug ?? trackId;
  const href = ROUTES.music(slug).root;
  const title = item.title ?? slug;
  const artist = item.artist ?? undefined;
  const hasMenuItems = Boolean(menuItems?.length);
  const [menuOpen, setMenuOpen] = useState(false);
  const favourite = useTrackFavourite(slug, {
    enabled: !menuOpen && hasMenuItems,
  });
  const favouriteCount = useTrackFavouriteCount(slug);
  const items: PopoverMenuItem[] = hasMenuItems
    ? [
        ...(menuItems ?? []),
        // Push "Favourites" into all menus
        {
          ariaBusy: favourite.isPending,
          ariaLabel: favourite.actionLabel,
          ariaPressed: favourite.isFavourite,
          closeOnSelect: false,
          disabled: favourite.isPending,
          icon: (
            <FavouriteIcon isFavourite={favourite.isFavourite} isLoading={favourite.isLoading} />
          ),
          id: 'favourite',
          label: 'Favourite',
          onSelect: async () => {
            await favourite.toggle();
          },
          type: 'action',
        },
        ...(favourite.isPending
          ? [
              {
                content: <LoadingBar />,
                id: 'favourite-loading',
                type: 'custom' as const,
              },
            ]
          : []),
      ]
    : [];

  return (
    <Card className="bg-card/80">
      <CardContent className="p-2">
        <div className="flex items-center gap-3">
          {/* Left column */}
          <div className="flex flex-col gap-1">
            <AppLink className="shrink-0" href={href}>
              {/* Artwork */}
              <Image
                alt=""
                aria-hidden="true"
                className={cn(
                  'rounded-md object-cover border border-border/50',
                  // This size matches the max width of the Fav button below
                  'size-13',
                  // Size it up at xs
                  'xs:size-14'
                )}
                height={104}
                sizes="40px, (min-width: 768px) 52px"
                src={ROUTES.music(slug).art('cover')}
                unoptimized
                width={104}
              />
            </AppLink>
            {/* Favourite (below xs) */}
            <FavouriteButton
              className="min-xs:hidden"
              isFavourite={favourite.isFavourite}
              isBusy={favourite.isRefreshing || favourite.isPending}
              isLoading={favourite.isLoading}
              // label={formatFavouriteCount(1697542)}
              label={favouriteCount.formattedCount}
              onClick={favourite.toggle}
              size="xs"
              tooltipLabel={favourite.actionLabel}
            />
          </div>

          {/* Middle column */}
          <div className="min-w-0 flex-1">
            {/* Title and artist */}
            <AppLink className="inline-flex max-w-full min-w-0 hover:underline" href={href}>
              <TitleArtist artist={artist} className="truncate text-sm" title={title} />
            </AppLink>
            <div className="flex flex-col gap-1 mt-1 min-w-0 text-muted-foreground truncate text-xs">
              {/* Metadata */}
              <MusicMetadata
                bpm={item.bpm}
                date={item.date}
                mixType={item.mixType}
                type={item.type ?? 'music'}
              />
              {/* Genre and tags */}
              <div
                className={cn(
                  'flex gap-1',
                  // below xs: stacked
                  'max-xs:flex-col',
                  // above xs: side-by-side, wrap
                  'xs:flex-row xs:flex-wrap'
                )}
              >
                <GenreList genres={item.genres} showIcon />
                <TagList showIcon tags={item.tags} />
              </div>
            </div>
          </div>

          {/* Right column (Card Actions) */}
          {(beforeActions || actions || hasMenuItems) && (
            <CardAction className={cn('ml-auto flex items-center gap-1 self-center shrink-0')}>
              {/* Favourite (xs and up) */}
              <FavouriteButton
                className="max-xs:hidden"
                isFavourite={favourite.isFavourite}
                isBusy={favourite.isRefreshing || favourite.isPending}
                isLoading={favourite.isLoading}
                label={favouriteCount.formattedCount}
                onClick={favourite.toggle}
                size="sm"
                tooltipLabel={favourite.actionLabel}
              />

              {beforeActions}
              {hasMenuItems ? (
                <PopoverMenu
                  align="start"
                  items={items}
                  label={`Options for ${title}`}
                  onOpenChange={setMenuOpen}
                  side="left"
                  trigger={
                    <IconTooltipButton
                      aria-label={`More options for ${title}`}
                      icon={faEllipsisVertical}
                      label="Options"
                      size="icon-md"
                      variant="ghost"
                    />
                  }
                />
              ) : (
                actions
              )}
            </CardAction>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
