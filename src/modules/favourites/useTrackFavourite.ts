'use client';

import { useLoggedInAction, useSession } from '@/modules/auth';
import { useCallback, useEffect } from 'react';
import { useFavouritesStore } from './FavouritesProvider';

type UseTrackFavouriteOptions = {
  enabled?: boolean;
};

export function useTrackFavourite(
  mediaSlug: string | null,
  { enabled = true }: UseTrackFavouriteOptions = {}
) {
  const { data: session, isPending: isSessionPending } = useSession();
  const userId = session?.user.id ?? null;
  const { favourites, initialDataLoaded, loadFavourite, toggleFavourite } = useFavouritesStore();
  const key = mediaSlug && userId ? JSON.stringify([userId, mediaSlug]) : null;
  const state = key ? (favourites[key] ?? null) : null;

  useEffect(() => {
    if (!mediaSlug || !userId || isSessionPending || !initialDataLoaded || !enabled) return;
    void loadFavourite(userId, mediaSlug);
  }, [enabled, initialDataLoaded, isSessionPending, loadFavourite, mediaSlug, userId]);

  const toggle = useLoggedInAction(
    useCallback(async () => {
      if (!mediaSlug || !userId) return false;
      return toggleFavourite(userId, mediaSlug);
    }, [mediaSlug, toggleFavourite, userId])
  );

  return {
    error: state?.error ?? null,
    isFavourite: state?.isFavourite ?? false,
    isRefreshing: state?.isRefreshing ?? false,
    isLoading:
      Boolean(mediaSlug) &&
      (isSessionPending ||
        Boolean(userId && enabled && (!initialDataLoaded || !state || state.isLoading))),
    isPending: state?.isPending ?? false,
    toggle,
  };
}
