'use client';

import type { CommentModerationAction, MediaComment } from '../types';
import { Comment } from './Comment';

/** Renders comments in a semantic list. */
export function CommentList({
  comments,
  onModerate,
}: {
  comments: MediaComment[];
  onModerate?: (commentId: string, action: CommentModerationAction) => Promise<void>;
}) {
  return (
    <ul className="space-y-4">
      {comments.map((comment) => (
        <li key={comment.id} id={`comment-${comment.id}`}>
          <Comment comment={comment} onModerate={onModerate} />
        </li>
      ))}
    </ul>
  );
}
