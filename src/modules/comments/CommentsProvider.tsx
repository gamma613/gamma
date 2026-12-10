'use client';

import { useSession } from '@/modules/auth/authClient';
import { useAuthModal } from '@/modules/auth/components/AuthModalProvider';
import { usePlayer, usePlayerProgress } from '@/modules/player';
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
import { CommentModal } from './components/CommentModal';
import type { CommentIntent, CommentModerationAction, CommentStatus, MediaComment } from './types';

// ----------------------------------------------------------------------

const STORAGE_KEY = 'gamma613.pending_comment_intent';

type TrackCommentsEntry = {
  comments: MediaComment[];
  count: number;
  isLoading: boolean;
  error: string | null;
  hasFetched: boolean;
};

type CommentsContextValue = {
  getTrackEntry: (slug: string) => TrackCommentsEntry;
  fetchComments: (slug: string, force?: boolean) => Promise<void>;
  submitComment: (params: {
    slug: string;
    body: string;
    timestampSeconds: number | null;
  }) => Promise<{ ok: true; comment: MediaComment } | { ok: false; error: string }>;
  moderateComment: (params: {
    slug: string;
    commentId: string;
    action: CommentModerationAction;
  }) => Promise<void>;
  initiateComment: (params: { slug: string; title?: string; source?: 'header' | 'page' }) => void;
  pageDraftTimestamp: { slug: string; timestampSeconds: number | null } | null;
  clearPageDraftTimestamp: () => void;
};

const DEFAULT_ENTRY: TrackCommentsEntry = {
  comments: [],
  count: 0,
  isLoading: false,
  error: null,
  hasFetched: false,
};

const CommentsContext = createContext<CommentsContextValue | null>(null);

function readStoredIntent(): CommentIntent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CommentIntent>;
    if (
      typeof parsed.slug === 'string' &&
      (parsed.source === 'header' || parsed.source === 'page') &&
      (parsed.timestampSeconds === null || typeof parsed.timestampSeconds === 'number')
    ) {
      return {
        slug: parsed.slug,
        title: typeof parsed.title === 'string' ? parsed.title : undefined,
        timestampSeconds: parsed.timestampSeconds,
        source: parsed.source,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeStoredIntent(intent: CommentIntent | null) {
  if (typeof window === 'undefined') return;
  try {
    if (intent) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(intent));
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function CommentsProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: isSessionPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const { track: currentTrack } = usePlayer();
  const { positionSeconds: currentTime } = usePlayerProgress();

  const [entries, setEntries] = useState<Record<string, TrackCommentsEntry>>({});
  const [modalIntent, setModalIntent] = useState<CommentIntent | null>(null);
  const [pageDraftTimestamp, setPageDraftTimestamp] = useState<{
    slug: string;
    timestampSeconds: number | null;
  } | null>(null);
  const pendingIntentRef = useRef<CommentIntent | null>(null);
  const inFlightRef = useRef<Record<string, boolean>>({});
  const previousUserIdRef = useRef<string | null | undefined>(undefined);

  const fetchComments = useCallback(async (slug: string, force = false) => {
    if (inFlightRef.current[slug]) return;
    inFlightRef.current[slug] = true;

    setEntries((prev) => {
      const existing = prev[slug] ?? DEFAULT_ENTRY;
      if (existing.hasFetched && !force) {
        inFlightRef.current[slug] = false;
        return prev;
      }
      return {
        ...prev,
        [slug]: { ...existing, isLoading: true, error: null },
      };
    });

    try {
      const response = await fetch(`/api/music/${encodeURIComponent(slug)}/comments`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to load comments.');
      }
      const data = (await response.json()) as { comments: MediaComment[]; count: number };
      setEntries((prev) => ({
        ...prev,
        [slug]: {
          comments: data.comments,
          count: data.count,
          isLoading: false,
          error: null,
          hasFetched: true,
        },
      }));
    } catch (error) {
      setEntries((prev) => ({
        ...prev,
        [slug]: {
          ...(prev[slug] ?? DEFAULT_ENTRY),
          isLoading: false,
          error: error instanceof Error ? error.message : 'Failed to load comments.',
          hasFetched: true,
        },
      }));
    } finally {
      inFlightRef.current[slug] = false;
    }
  }, []);

  const executeIntent = useCallback((intent: CommentIntent) => {
    setModalIntent(intent);
  }, []);

  // Invalidate cached comments whenever the authenticated user changes (login/logout)
  useEffect(() => {
    if (isSessionPending) return;
    const currentUserId = session?.user?.id ?? null;
    if (previousUserIdRef.current === undefined) {
      previousUserIdRef.current = currentUserId;
      return;
    }
    if (previousUserIdRef.current !== currentUserId) {
      previousUserIdRef.current = currentUserId;
      inFlightRef.current = {};
      setEntries({});
    }
  }, [isSessionPending, session?.user?.id]);

  // Carry pending comment intent through login, registration, and password reset
  useEffect(() => {
    if (isSessionPending || !session?.user) return;

    const intent = pendingIntentRef.current ?? readStoredIntent();
    if (!intent) return;

    pendingIntentRef.current = null;
    writeStoredIntent(null);
    executeIntent(intent);
  }, [executeIntent, isSessionPending, session?.user]);

  const initiateComment = useCallback(
    ({
      slug,
      title,
      source = 'header',
    }: {
      slug: string;
      title?: string;
      source?: 'header' | 'page';
    }) => {
      const isCurrentlyPlayingThisTrack = currentTrack?.slug === slug;
      const timestampSeconds = isCurrentlyPlayingThisTrack ? Math.floor(currentTime) : null;

      const intent: CommentIntent = {
        slug,
        title,
        timestampSeconds,
        source,
      };

      if (!session?.user) {
        pendingIntentRef.current = intent;
        writeStoredIntent(intent);
        openAuthModal('signin');
        return;
      }

      executeIntent(intent);
    },
    [currentTime, currentTrack?.slug, executeIntent, openAuthModal, session?.user]
  );

  const submitComment = useCallback(
    async ({
      slug,
      body,
      timestampSeconds,
    }: {
      slug: string;
      body: string;
      timestampSeconds: number | null;
    }): Promise<{ ok: true; comment: MediaComment } | { ok: false; error: string }> => {
      try {
        const response = await fetch(`/api/music/${encodeURIComponent(slug)}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body, timestampSeconds }),
        });

        const data = (await response.json()) as { comment?: MediaComment; error?: string };
        if (!response.ok || !data.comment) {
          return { ok: false, error: data.error ?? 'Failed to submit comment.' };
        }

        const created = data.comment;
        setEntries((prev) => {
          const existing = prev[slug] ?? DEFAULT_ENTRY;
          const nextComments = sortComments([...existing.comments, created]);
          return {
            ...prev,
            [slug]: {
              ...existing,
              comments: nextComments,
              count: nextComments.length,
              hasFetched: true,
            },
          };
        });

        return { ok: true, comment: created };
      } catch {
        return { ok: false, error: 'Network error while submitting comment.' };
      }
    },
    []
  );

  const moderateComment = useCallback(
    async ({
      slug,
      commentId,
      action,
    }: {
      slug: string;
      commentId: string;
      action: CommentModerationAction;
    }) => {
      const url = `/api/music/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}`;
      const response = await fetch(url, {
        method: action === 'delete' ? 'DELETE' : 'PATCH',
        ...(action === 'delete'
          ? {}
          : {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action }),
            }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? 'Failed to update comment.');
      }

      setEntries((prev) => {
        const existing = prev[slug] ?? DEFAULT_ENTRY;
        const status: CommentStatus = action === 'hide' ? 'hidden' : 'approved';
        const comments =
          action === 'delete'
            ? existing.comments.filter((comment) => comment.id !== commentId)
            : existing.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      status,
                    }
                  : comment
              );
        return {
          ...prev,
          [slug]: { ...existing, comments, count: comments.length },
        };
      });
    },
    []
  );

  const getTrackEntry = useCallback(
    (slug: string): TrackCommentsEntry => entries[slug] ?? DEFAULT_ENTRY,
    [entries]
  );

  const clearPageDraftTimestamp = useCallback(() => {
    setPageDraftTimestamp(null);
  }, []);

  const value = useMemo<CommentsContextValue>(
    () => ({
      getTrackEntry,
      fetchComments,
      submitComment,
      moderateComment,
      initiateComment,
      pageDraftTimestamp,
      clearPageDraftTimestamp,
    }),
    [
      clearPageDraftTimestamp,
      fetchComments,
      getTrackEntry,
      initiateComment,
      pageDraftTimestamp,
      submitComment,
      moderateComment,
    ]
  );

  return (
    <CommentsContext.Provider value={value}>
      {children}
      <CommentModal intent={modalIntent} onClose={() => setModalIntent(null)} />
    </CommentsContext.Provider>
  );
}

function sortComments(comments: MediaComment[]): MediaComment[] {
  return [...comments].sort((a, b) => {
    const aHasTs = a.timestampSeconds !== null;
    const bHasTs = b.timestampSeconds !== null;
    if (aHasTs && !bHasTs) return -1;
    if (!aHasTs && bHasTs) return 1;
    if (aHasTs && bHasTs && a.timestampSeconds !== b.timestampSeconds) {
      return (a.timestampSeconds ?? 0) - (b.timestampSeconds ?? 0);
    }
    return b.createdAt - a.createdAt;
  });
}

export function useCommentsContext(): CommentsContextValue {
  const context = useContext(CommentsContext);
  if (!context) {
    throw new Error('Comment hooks must be used within CommentsProvider.');
  }
  return context;
}
