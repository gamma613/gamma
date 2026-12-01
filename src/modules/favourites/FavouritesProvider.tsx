'use client';

import { useAuthModal, useSession } from '@/modules/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type FavouriteEntry = {
  error: string | null;
  isFavourite: boolean;
  isLoading: boolean;
  isPending: boolean;
  isRefreshing: boolean;
  loadedAt: number;
};

type FavouriteCountEntry = {
  count: number | null;
  error: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  loadedAt: number;
};

type FavouriteStoreData = {
  favourites: Record<string, FavouriteEntry>;
  counts: Record<string, FavouriteCountEntry>;
};

type FavouriteStore = FavouriteStoreData & {
  initialDataLoaded: boolean;
  loadFavourite: (userId: string, mediaSlug: string) => Promise<void>;
  loadCount: (mediaSlug: string) => Promise<void>;
  toggleFavourite: (userId: string, mediaSlug: string) => Promise<boolean>;
};

type FavouriteResponse = { isFavourite?: unknown };
type FavouriteCountResponse = { favouriteCount?: unknown };
type MusicFavourite = {
  favouriteCount: number;
  isFavourite: boolean;
  slug: string;
};
type MusicFavouritesResponse = { items?: unknown };

const FavouriteStoreContext = createContext<FavouriteStore | null>(null);
const EMPTY_STORE: FavouriteStoreData = { counts: {}, favourites: {} };
const CACHE_DURATION_MS = 60_000;

function getFavouriteKey(userId: string, mediaSlug: string) {
  return JSON.stringify([userId, mediaSlug]);
}

async function getResponseError(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === 'string') return body.error;
  } catch {
    // Use the provided fallback when the response has no readable JSON body.
  }
  return fallback;
}

export function FavouritesProvider({ children }: { children: ReactNode }) {
  const { openAuthModal } = useAuthModal();
  const { data: session, isPending: isSessionPending } = useSession();
  const userId = session?.user.id ?? null;
  let sessionKey: string | null = null;
  if (!isSessionPending) {
    sessionKey = userId ? JSON.stringify(['user', userId]) : 'anonymous';
  }
  const [data, setData] = useState<FavouriteStoreData>(EMPTY_STORE);
  const [loadedSessionKeys, setLoadedSessionKeys] = useState<Set<string>>(new Set());
  const dataRef = useRef(data);
  const loadedSessionKeysRef = useRef(new Set<string>());
  const initialRequests = useRef(new Map<string, Promise<void>>());
  const favouriteRequests = useRef(new Map<string, Promise<void>>());
  const countRequests = useRef(new Map<string, Promise<void>>());
  const toggleRequests = useRef(new Set<string>());

  const updateData = useCallback((update: (current: FavouriteStoreData) => FavouriteStoreData) => {
    const next = update(dataRef.current);
    dataRef.current = next;
    setData(next);
  }, []);

  const markInitialDataLoaded = useCallback((key: string) => {
    if (loadedSessionKeysRef.current.has(key)) return;
    const next = new Set(loadedSessionKeysRef.current);
    next.add(key);
    loadedSessionKeysRef.current = next;
    setLoadedSessionKeys(next);
  }, []);

  const loadInitialData = useCallback(
    (key: string, currentUserId: string | null) => {
      if (loadedSessionKeysRef.current.has(key)) return Promise.resolve();

      const pendingRequest = initialRequests.current.get(key);
      if (pendingRequest) return pendingRequest;

      const request = (async () => {
        try {
          const response = await fetch('/api/favourites', { cache: 'no-store' });
          if (!response.ok) {
            throw new Error('Could not load initial favourite data.');
          }

          const result = (await response.json()) as MusicFavouritesResponse;
          if (!Array.isArray(result.items)) {
            throw new Error('The initial favourite data response was invalid.');
          }
          const items = result.items.filter(isMusicFavourite);
          if (items.length !== result.items.length) {
            throw new Error('The initial favourite data response was invalid.');
          }

          const loadedAt = Date.now();
          updateData((store) => {
            const favourites = { ...store.favourites };
            const counts = { ...store.counts };

            for (const item of items) {
              if (currentUserId) {
                favourites[getFavouriteKey(currentUserId, item.slug)] = {
                  error: null,
                  isFavourite: item.isFavourite,
                  isLoading: false,
                  isPending: false,
                  isRefreshing: false,
                  loadedAt,
                };
              }
              counts[item.slug] = {
                count: item.favouriteCount,
                error: false,
                isLoading: false,
                isRefreshing: false,
                loadedAt,
              };
            }

            return { counts, favourites };
          });
        } catch (error) {
          console.error('Could not preload music favourite data.', error);
        } finally {
          initialRequests.current.delete(key);
          markInitialDataLoaded(key);
        }
      })();

      initialRequests.current.set(key, request);
      return request;
    },
    [markInitialDataLoaded, updateData]
  );

  useEffect(() => {
    if (!sessionKey) return;
    void loadInitialData(sessionKey, userId);
  }, [loadInitialData, sessionKey, userId]);

  const loadFavourite = useCallback(
    (userId: string, mediaSlug: string) => {
      const key = getFavouriteKey(userId, mediaSlug);
      const current = dataRef.current.favourites[key];
      if (current?.isPending || toggleRequests.current.has(key)) return Promise.resolve();
      if (
        current &&
        !current.isLoading &&
        !current.isRefreshing &&
        current.error === null &&
        Date.now() - current.loadedAt < CACHE_DURATION_MS
      ) {
        return Promise.resolve();
      }

      const pendingRequest = favouriteRequests.current.get(key);
      if (pendingRequest) return pendingRequest;
      const hasKnownValue = Boolean(current && current.loadedAt > 0 && current.error === null);

      updateData((store) => ({
        ...store,
        favourites: {
          ...store.favourites,
          [key]: {
            error: null,
            isFavourite: current?.isFavourite ?? false,
            isLoading: !hasKnownValue,
            isPending: false,
            isRefreshing: hasKnownValue,
            loadedAt: current?.loadedAt ?? 0,
          },
        },
      }));

      const request = (async () => {
        try {
          const response = await fetch(`/api/music/${encodeURIComponent(mediaSlug)}/favourite`, {
            cache: 'no-store',
          });
          if (!response.ok) {
            throw new Error(await getResponseError(response, 'Could not load favourite state.'));
          }

          const { isFavourite } = (await response.json()) as FavouriteResponse;
          if (typeof isFavourite !== 'boolean') {
            throw new Error('The favourite response was invalid.');
          }

          updateData((store) => ({
            ...store,
            favourites: {
              ...store.favourites,
              [key]: {
                error: null,
                isFavourite,
                isLoading: false,
                isPending: false,
                isRefreshing: false,
                loadedAt: Date.now(),
              },
            },
          }));
        } catch (error) {
          updateData((store) => ({
            ...store,
            favourites: {
              ...store.favourites,
              [key]: {
                error:
                  error instanceof Error
                    ? error.message
                    : 'Could not load favourite state. Please try again.',
                isFavourite: current?.isFavourite ?? false,
                isLoading: false,
                isPending: false,
                isRefreshing: false,
                loadedAt: Date.now(),
              },
            },
          }));
        } finally {
          favouriteRequests.current.delete(key);
        }
      })();

      favouriteRequests.current.set(key, request);
      return request;
    },
    [updateData]
  );

  const loadCount = useCallback(
    (mediaSlug: string) => {
      const current = dataRef.current.counts[mediaSlug];
      if (
        current &&
        !current.isLoading &&
        !current.isRefreshing &&
        !current.error &&
        current.count !== null &&
        Date.now() - current.loadedAt < CACHE_DURATION_MS
      ) {
        return Promise.resolve();
      }

      const pendingRequest = countRequests.current.get(mediaSlug);
      if (pendingRequest) return pendingRequest;
      const hasKnownValue = Boolean(current && current.count !== null && !current.error);

      updateData((store) => ({
        ...store,
        counts: {
          ...store.counts,
          [mediaSlug]: {
            count: current?.count ?? null,
            error: false,
            isLoading: !hasKnownValue,
            isRefreshing: hasKnownValue,
            loadedAt: current?.loadedAt ?? 0,
          },
        },
      }));

      const request = (async () => {
        try {
          const response = await fetch(
            `/api/music/${encodeURIComponent(mediaSlug)}/favourite/count`,
            { cache: 'no-store' }
          );
          if (!response.ok) {
            throw new Error('Could not load favourite count.');
          }

          const { favouriteCount } = (await response.json()) as FavouriteCountResponse;
          if (
            typeof favouriteCount !== 'number' ||
            !Number.isSafeInteger(favouriteCount) ||
            favouriteCount < 0
          ) {
            throw new Error('The favourite count response was invalid.');
          }

          updateData((store) => ({
            ...store,
            counts: {
              ...store.counts,
              [mediaSlug]: {
                count: favouriteCount,
                error: false,
                isLoading: false,
                isRefreshing: false,
                loadedAt: Date.now(),
              },
            },
          }));
        } catch {
          updateData((store) => ({
            ...store,
            counts: {
              ...store.counts,
              [mediaSlug]: {
                count: null,
                error: true,
                isLoading: false,
                isRefreshing: false,
                loadedAt: Date.now(),
              },
            },
          }));
        } finally {
          countRequests.current.delete(mediaSlug);
        }
      })();

      countRequests.current.set(mediaSlug, request);
      return request;
    },
    [updateData]
  );

  const toggleFavourite = useCallback(
    async (userId: string, mediaSlug: string) => {
      const key = getFavouriteKey(userId, mediaSlug);
      const current = dataRef.current.favourites[key];
      if (
        !current ||
        current.isLoading ||
        current.isPending ||
        current.isRefreshing ||
        toggleRequests.current.has(key)
      ) {
        return false;
      }

      const nextIsFavourite = !current.isFavourite;
      toggleRequests.current.add(key);
      updateData((store) => ({
        ...store,
        favourites: {
          ...store.favourites,
          [key]: { ...current, error: null, isPending: true, isRefreshing: false },
        },
      }));

      try {
        const response = await fetch(`/api/music/${encodeURIComponent(mediaSlug)}/favourite`, {
          method: nextIsFavourite ? 'PUT' : 'DELETE',
        });
        if (response.status === 401) {
          openAuthModal('signin');
          return false;
        }
        if (!response.ok) {
          throw new Error(await getResponseError(response, 'Could not update favourite.'));
        }

        updateData((store) => {
          const count = store.counts[mediaSlug];
          return {
            ...store,
            counts:
              count?.count === null || !count
                ? store.counts
                : {
                    ...store.counts,
                    [mediaSlug]: {
                      ...count,
                      count: Math.max(0, count.count + (nextIsFavourite ? 1 : -1)),
                      loadedAt: Date.now(),
                    },
                  },
            favourites: {
              ...store.favourites,
              [key]: {
                error: null,
                isFavourite: nextIsFavourite,
                isLoading: false,
                isPending: true,
                isRefreshing: false,
                loadedAt: Date.now(),
              },
            },
          };
        });
        return true;
      } catch (error) {
        updateData((store) => ({
          ...store,
          favourites: {
            ...store.favourites,
            [key]: {
              ...store.favourites[key],
              error:
                error instanceof Error
                  ? error.message
                  : 'Could not update favourite. Please try again.',
            },
          },
        }));
        return false;
      } finally {
        toggleRequests.current.delete(key);
        updateData((store) => ({
          ...store,
          favourites: {
            ...store.favourites,
            [key]: { ...store.favourites[key], isPending: false },
          },
        }));
      }
    },
    [openAuthModal, updateData]
  );

  const value = useMemo(
    () => ({
      ...data,
      initialDataLoaded: Boolean(sessionKey && loadedSessionKeys.has(sessionKey)),
      loadFavourite,
      loadCount,
      toggleFavourite,
    }),
    [data, loadCount, loadFavourite, loadedSessionKeys, sessionKey, toggleFavourite]
  );

  return <FavouriteStoreContext.Provider value={value}>{children}</FavouriteStoreContext.Provider>;
}

function isMusicFavourite(value: unknown): value is MusicFavourite {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.slug === 'string' &&
    typeof item.isFavourite === 'boolean' &&
    typeof item.favouriteCount === 'number' &&
    Number.isSafeInteger(item.favouriteCount) &&
    item.favouriteCount >= 0
  );
}

export function useFavouritesStore() {
  const store = useContext(FavouriteStoreContext);
  if (!store) {
    throw new Error('Favourite hooks must be used within FavouritesProvider.');
  }
  return store;
}
