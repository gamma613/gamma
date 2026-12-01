'use client';

import { useAuthModal, useLoggedInAction, useSession } from '@/modules/auth';
import { useCallback, useEffect, useRef, useState } from 'react';

type FavouriteState = {
  error: string | null;
  isFavourite: boolean;
  isLoading: boolean;
  mediaSlug: string;
  userId: string;
};

type FavouriteResponse = {
  isFavourite: boolean;
};

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === 'string') return body.error;
  } catch {
    // Use the provided fallback when the response has no readable JSON body.
  }
  return fallback;
}

export function useTrackFavourite(mediaSlug: string | null) {
  const { data: session, isPending: isSessionPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const userId = session?.user.id ?? null;
  const [state, setState] = useState<FavouriteState | null>(null);
  const [pendingFor, setPendingFor] = useState<string | null>(null);
  const inFlight = useRef(false);
  const activeState =
    mediaSlug && userId && state?.mediaSlug === mediaSlug && state.userId === userId ? state : null;

  useEffect(() => {
    if (!mediaSlug || !userId || isSessionPending) return;

    let active = true;
    void (async () => {
      try {
        const response = await fetch(`/api/music/${encodeURIComponent(mediaSlug)}/favourite`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, 'Could not load favourite state.'));
        }
        const result = (await response.json()) as FavouriteResponse;
        if (typeof result.isFavourite !== 'boolean') {
          throw new Error('The favourite response was invalid.');
        }
        if (active) {
          setState({
            error: null,
            isFavourite: result.isFavourite,
            isLoading: false,
            mediaSlug,
            userId,
          });
        }
      } catch {
        if (active) {
          setState({
            error: 'Could not load favourite state. Please try again.',
            isFavourite: false,
            isLoading: false,
            mediaSlug,
            userId,
          });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isSessionPending, mediaSlug, userId]);

  const toggle = useLoggedInAction(
    useCallback(async () => {
      if (!mediaSlug || !userId || inFlight.current) return false;
      inFlight.current = true;
      setPendingFor(mediaSlug);

      try {
        const nextIsFavourite = !activeState?.isFavourite;
        const response = await fetch(`/api/music/${encodeURIComponent(mediaSlug)}/favourite`, {
          method: nextIsFavourite ? 'PUT' : 'DELETE',
        });
        if (response.status === 401) {
          openAuthModal('signin');
          return false;
        }
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, 'Could not update favourite.'));
        }
        setState({
          error: null,
          isFavourite: nextIsFavourite,
          isLoading: false,
          mediaSlug,
          userId,
        });
        return true;
      } catch {
        setState({
          error: 'Could not update favourite. Please try again.',
          isFavourite: Boolean(activeState?.isFavourite),
          isLoading: false,
          mediaSlug,
          userId,
        });
        return false;
      } finally {
        inFlight.current = false;
        setPendingFor(null);
      }
    }, [activeState?.isFavourite, mediaSlug, openAuthModal, userId])
  );

  return {
    error: activeState?.error ?? null,
    isFavourite: activeState?.isFavourite ?? false,
    isLoading: Boolean(mediaSlug) && (isSessionPending || (Boolean(userId) && !activeState)),
    isPending: pendingFor === mediaSlug,
    toggle,
  };
}
