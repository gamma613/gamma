'use client';

import { CommentButton } from '@/components/buttons/CommentButton';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useCommentsContext } from '../CommentsProvider';
import { useTrackComments } from '../useTrackComments';
import { formatCommentBody, formatCommentTimestamp } from '../utils';

export function CommentsSection({ slug, title }: { slug: string; title: string }) {
  const { initiateComment } = useCommentsContext();
  const { comments, isLoading, error } = useTrackComments(slug);

  const addCommentButton = (
    <div>
      <CommentButton
        className="h-10 min-w-10 rounded-full px-4"
        actionLabel="Add a comment"
        showLabel
        onComment={() => initiateComment({ slug, title })}
        variant="outline"
      />
    </div>
  );

  let content: React.ReactNode;
  if (isLoading) {
    content = <p className="text-sm text-muted-foreground">Loading comments...</p>;
  } else if (error) {
    content = <p className="text-sm text-destructive">{error}</p>;
  } else if (comments.length === 0) {
    content = (
      <p className="text-sm text-muted-foreground">No comments yet. Be the first to comment!</p>
    );
  } else {
    content = (
      <>
        <ul className="space-y-4">
          {comments.map((comment) => (
            <li
              key={comment.id}
              id={`comment-${comment.id}`}
              className="scroll-mt-24 rounded-xl border border-border p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{comment.authorName}</span>
                  {comment.timestampSeconds !== null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      <FontAwesomeIcon icon={faClock} className="size-3" />
                      {formatCommentTimestamp(comment.timestampSeconds)}
                    </span>
                  ) : null}
                  {comment.status === 'pending' ? (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                      Pending approval
                    </span>
                  ) : null}
                </div>
                <time
                  dateTime={new Date(comment.createdAt * 1000).toISOString()}
                  className="text-xs text-muted-foreground"
                >
                  {new Date(comment.createdAt * 1000).toLocaleDateString()}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">
                {formatCommentBody(comment.body)}
              </p>
            </li>
          ))}
        </ul>
        {comments.length >= 5 ? addCommentButton : null}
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
