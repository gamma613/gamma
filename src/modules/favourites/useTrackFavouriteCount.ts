'use client';

import { useEffect } from 'react';
import { useFavouritesStore } from './FavouritesProvider';

export function formatFavouriteCount(count: number) {
  return new Intl.NumberFormat('en', {
    maximumFractionDigits: 1,
    notation: 'compact',
  })
    .format(count)
    .replace(/([KMBT])$/, (unit) => unit.toLowerCase());
}

export function useTrackFavouriteCount(mediaSlug: string | null) {
  const { counts, initialDataLoaded, loadCount } = useFavouritesStore();
  const state = mediaSlug ? (counts[mediaSlug] ?? null) : null;

  useEffect(() => {
    if (mediaSlug && initialDataLoaded) void loadCount(mediaSlug);
  }, [initialDataLoaded, loadCount, mediaSlug]);

  return {
    count: state?.count ?? null,
    error: state?.error ?? false,
    isLoading: Boolean(mediaSlug) && (!initialDataLoaded || !state || state.isLoading),
  };
}
