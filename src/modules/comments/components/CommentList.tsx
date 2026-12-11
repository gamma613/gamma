'use client';

import { useCallback } from 'react';
import { useCommentsContext } from '../CommentsProvider';
import type { MediaComment } from '../types';
import { Comment } from './Comment';

/** Renders comments in a semantic list. */
export function CommentList({ comments, slug }: { comments: MediaComment[]; slug: string }) {
  const { removeComment, updateCommentStatus } = useCommentsContext();
  const onRemove = useCallback(
    (commentId: string) => removeComment(slug, commentId),
    [removeComment, slug]
  );
  const onStatusChange = useCallback(
    (commentId: string, status: MediaComment['status']) =>
      updateCommentStatus(slug, commentId, status),
    [slug, updateCommentStatus]
  );

  return (
    <ul className="space-y-4">
      {comments.map((comment) => (
        <li key={comment.id} id={`comment-${comment.id}`}>
          <Comment
            comment={comment}
            onRemove={onRemove}
            onStatusChange={onStatusChange}
            slug={slug}
          />
        </li>
      ))}
    </ul>
  );
}
