'use client';

import { useEffect } from 'react';
import { useCommentsContext } from './CommentsProvider';

export function useTrackComments(slug: string) {
  const { getTrackEntry, fetchComments, submitComment } = useCommentsContext();
  const entry = getTrackEntry(slug);

  useEffect(() => {
    if (!entry.hasFetched && !entry.isLoading) {
      void fetchComments(slug);
    }
  }, [entry.hasFetched, entry.isLoading, fetchComments, slug]);

  return {
    comments: entry.comments,
    count: entry.count,
    isLoading: entry.isLoading,
    hasFetched: entry.hasFetched,
    error: entry.error,
    refresh: () => fetchComments(slug, true),
    submitComment: (body: string, timestampSeconds: number | null) =>
      submitComment({ slug, body, timestampSeconds }),
  };
}
