'use client';

import { useCallback, useEffect, useState } from 'react';

type FavouriteCountState = {
  count: number | null;
  error: boolean;
  isLoading: boolean;
  mediaSlug: string;
};

type FavouriteCountResponse = {
  favouriteCount?: unknown;
};

export function formatFavouriteCount(count: number) {
  return new Intl.NumberFormat('en', {
    maximumFractionDigits: 1,
    notation: 'compact',
  })
    .format(count)
    .replace(/([KMBT])$/, (unit) => unit.toLowerCase());
}

export function useTrackFavouriteCount(mediaSlug: string | null) {
  const [state, setState] = useState<FavouriteCountState | null>(null);
  const activeState = mediaSlug && state?.mediaSlug === mediaSlug ? state : null;

  useEffect(() => {
    if (!mediaSlug) return;

    const controller = new AbortController();
    setState({ count: null, error: false, isLoading: true, mediaSlug });

    void (async () => {
      try {
        const response = await fetch(
          `/api/music/${encodeURIComponent(mediaSlug)}/favourite/count`,
          { cache: 'no-store', signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error('Could not load favourite count.');
        }

        const result = (await response.json()) as FavouriteCountResponse;
        if (
          typeof result.favouriteCount !== 'number' ||
          !Number.isSafeInteger(result.favouriteCount) ||
          result.favouriteCount < 0
        ) {
          throw new Error('The favourite count response was invalid.');
        }

        if (!controller.signal.aborted) {
          setState({
            count: result.favouriteCount,
            error: false,
            isLoading: false,
            mediaSlug,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ count: null, error: true, isLoading: false, mediaSlug });
        }
      }
    })();

    return () => controller.abort();
  }, [mediaSlug]);

  const adjustCount = useCallback(
    (delta: number) => {
      if (!mediaSlug) return;
      setState((current) => {
        if (!current || current.mediaSlug !== mediaSlug || current.count === null) {
          return current;
        }
        return {
          ...current,
          count: Math.max(0, current.count + delta),
        };
      });
    },
    [mediaSlug]
  );

  return {
    adjustCount,
    count: activeState?.count ?? null,
    error: activeState?.error ?? false,
    isLoading: Boolean(mediaSlug) && (!activeState || activeState.isLoading),
  };
}
