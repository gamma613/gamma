'use client';

import { useTrackFavourite } from '../hooks/useTrackFavourite';
import { useTrackFavouriteCount } from '../hooks/useTrackFavouriteCount';
import { FavouriteButton, type FavouriteButtonProps } from './FavouriteButton';

// ----------------------------------------------------------------------

export type TrackFavouriteButtonProps = Omit<
  FavouriteButtonProps,
  'children' | 'isBusy' | 'isFavourite' | 'isLoading' | 'label' | 'onClick' | 'tooltipLabel'
> & {
  /** Whether to display the formatted favourite count next to the heart. */
  showCount?: boolean;
  /** Track slug (nullable when player has no active track). */
  slug: string | null;
};

/**
 * Self-contained track favourite toggle button wired to `useTrackFavourite`
 * and (optionally) `useTrackFavouriteCount`.
 */
export function TrackFavouriteButton({
  disabled = false,
  showCount = false,
  slug,
  ...buttonProps
}: TrackFavouriteButtonProps) {
  const favourite = useTrackFavourite(slug);
  const favouriteCount = useTrackFavouriteCount(showCount ? slug : null);

  return (
    <FavouriteButton
      {...buttonProps}
      disabled={disabled || !slug}
      isBusy={favourite.isRefreshing || favourite.isPending}
      isFavourite={favourite.isFavourite}
      isLoading={favourite.isLoading}
      label={showCount ? favouriteCount.formattedCount : undefined}
      onClick={favourite.toggle}
      tooltipLabel={favourite.actionLabel}
    />
  );
}
