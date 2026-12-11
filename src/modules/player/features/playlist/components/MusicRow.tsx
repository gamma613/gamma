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
import { FavouriteButton } from '@/components/buttons';
import { IconButton } from '@/components/buttons/IconButton';
import { FavouriteIcon } from '@/components/Icons';
import { GenreList, type MusicGenre } from '@/components/music/GenreList';
import { MusicMetadata } from '@/components/music/MusicMetadata';
import type { MixType } from '@/components/music/MusicTypeLabel';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import {
  formatFavouriteCount,
  useTrackFavourite,
  useTrackFavouriteCount,
} from '@/modules/favourites';
import { faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import { useState } from 'react';
import type React from 'react';
import type { PlayerTrackId } from '../../../context/types';

// ----------------------------------------------------------------------

export type PlaylistMusicItem = {
  artist?: string | null;
  bpm?: number | null;
  date?: Date | null;
  genres?: MusicGenre[] | null;
  mixType?: MixType | null;
  slug: string;
  title: string;
  type?: string;
};

export function MusicRow({
  actions,
  beforeActions,
  hideInlineFavourite = false,
  item,
  left,
  menuItems,
  trackId,
}: {
  actions?: React.ReactNode;
  beforeActions?: React.ReactNode;
  hideInlineFavourite?: boolean;
  item: PlaylistMusicItem | null;
  left?: React.ReactNode;
  menuItems?: PopoverMenuItem[];
  trackId: PlayerTrackId;
}) {
  const slug = item?.slug ?? trackId;
  const href = ROUTES.music(slug).root;
  const title = item?.title ?? slug;
  const artist = item?.artist ?? undefined;
  const hasMenuItems = Boolean(menuItems?.length);
  const [menuOpen, setMenuOpen] = useState(false);
  const favourite = useTrackFavourite(slug, {
    enabled: !hideInlineFavourite || (menuOpen && hasMenuItems),
  });
  const favouriteCount = useTrackFavouriteCount(hideInlineFavourite ? null : slug);
  const favouriteCountLabel =
    favouriteCount.count === null ? '...' : formatFavouriteCount(favouriteCount.count);
  const items: PopoverMenuItem[] = hasMenuItems
    ? [
        ...(menuItems ?? []),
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
          {/* Play button */}
          {left ? left : null}

          {/* Artwork */}
          <AppLink className="shrink-0" href={href}>
            <Image
              alt=""
              aria-hidden="true"
              className="size-10 md:size-13 rounded-md object-cover border border-border/50"
              height={104}
              sizes="40px, (min-width: 768px) 52px"
              src={ROUTES.music(slug).art('cover')}
              unoptimized
              width={104}
            />
          </AppLink>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <AppLink className="inline-flex max-w-full min-w-0 hover:underline" href={href}>
              <TitleArtist
                artist={artist}
                className="truncate text-sm md:text-base"
                title={title}
              />
            </AppLink>
            <div className="min-w-0 text-muted-foreground truncate text-xs md:text-sm">
              <MetaData item={item} />
            </div>
          </div>

          {/* Actions */}
          {(beforeActions || actions || hasMenuItems || !hideInlineFavourite) && (
            <CardAction className={cn('ml-auto flex items-center gap-1 self-center shrink-0')}>
              {!hideInlineFavourite && (
                <FavouriteButton
                  className="hidden sm:inline-flex"
                  actionLabel={favourite.actionLabel}
                  isFavourite={favourite.isFavourite}
                  isBusy={favourite.isRefreshing || favourite.isPending}
                  isLoading={favourite.isLoading}
                  label={favouriteCountLabel}
                  onToggle={favourite.toggle}
                  size="sm"
                  iconSize="sm"
                  variant="outline"
                />
              )}
              {beforeActions}
              {hasMenuItems ? (
                <PopoverMenu
                  align="start"
                  items={items}
                  label={`Options for ${title}`}
                  onOpenChange={setMenuOpen}
                  side="left"
                  trigger={
                    <IconButton
                      aria-label={`More options for ${title}`}
                      icon={faEllipsisVertical}
                      label="Options"
                      type="button"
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

function MetaData({ item }: { item: PlaylistMusicItem | null }) {
  if (!item) return null;
  const genres = item.genres?.filter(Boolean) ?? [];

  return (
    <>
      <MusicMetadata
        bpm={item.bpm}
        date={item.date}
        mixType={item.mixType}
        type={item.type ?? 'music'}
      />
      {genres.length > 0 && <GenreList genres={genres} />}
    </>
  );
}
