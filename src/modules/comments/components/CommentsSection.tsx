'use client';

import { Alert, LoadingBar } from '@/components';
import { CommentButton } from '@/components/buttons/CommentButton';
import { useState } from 'react';
import { useCommentsContext } from '../CommentsProvider';
import type { CommentModerationAction } from '../types';
import { useTrackComments } from '../useTrackComments';
import { CommentList } from './CommentList';

/** Loads comments, lists them, and lets authenticated users contribute.  */
export function CommentsSection({ slug, title }: { slug: string; title: string }) {
  const { initiateComment, moderateComment } = useCommentsContext();
  const { comments, isLoading, hasFetched, error } = useTrackComments(slug);
  const [moderationError, setModerationError] = useState<string | null>(null);

  const runModeration = async (commentId: string, action: CommentModerationAction) => {
    setModerationError(null);
    try {
      await moderateComment({ slug, commentId, action });
    } catch (error) {
      setModerationError(error instanceof Error ? error.message : 'Failed to update comment.');
    }
  };

  const addCommentButton = (
    <CommentButton
      className="h-10 min-w-10 rounded-full px-4"
      actionLabel="Add a comment"
      showLabel
      onComment={() => initiateComment({ slug, title })}
      variant="outline"
    />
  );

  let content: React.ReactNode;
  if (isLoading || !hasFetched) {
    content = <LoadingBar text="Loading comments" />;
  } else if (error) {
    content = <Alert severity="error">{error}</Alert>;
  } else if (comments.length === 0) {
    content = <Alert severity="info">No comments yet. Be the first to comment!</Alert>;
  } else {
    content = (
      <>
        {comments.length >= 5 && addCommentButton}
        <CommentList comments={comments} onModerate={runModeration} />
        {moderationError && <Alert severity="error">{moderationError}</Alert>}
      </>
    );
  }

  return (
    <div className="space-y-6">
      {addCommentButton}
      {content}
    </div>
  );
}
