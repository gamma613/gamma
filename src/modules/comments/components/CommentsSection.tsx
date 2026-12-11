'use client';

import { Alert, LoadingBar } from '@/components';
import { useCommentsContext } from '../CommentsProvider';
import { useTrackComments } from '../useTrackComments';
import { CommentButton } from './CommentButton';
import { CommentList } from './CommentList';

/** Loads comments, lists them, and lets authenticated users contribute.  */
export function CommentsSection({ slug, title }: { slug: string; title: string }) {
  const { initiateComment } = useCommentsContext();
  const { comments, isLoading, hasFetched, error } = useTrackComments(slug);

  const addCommentButton = (
    <CommentButton onClick={() => initiateComment({ slug, title })} variant="outline" />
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
        <CommentList comments={comments} slug={slug} />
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
