'use client';

import { Card, CardContent, CardFooter, StatusChip } from '@/components';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { CommentStatus, MediaComment } from '../types';
import { formatCommentBody, formatCommentTimestamp } from '../utils';
import { CommentActions } from './CommentActions';

// ----------------------------------------------------------------------

/** Renders a comment card */
export function Comment({
  comment,
  onRemove,
  onStatusChange,
  slug,
}: {
  comment: MediaComment;
  onRemove?: (commentId: string) => void;
  onStatusChange?: (commentId: string, status: CommentStatus) => void;
  slug?: string;
}) {
  const postedDate = new Date(comment.createdAt * 1000);
  const postedDateDisplay = postedDate.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <Card>
      <CardContent>
        {comment.timestampSeconds !== null && (
          <div className="mb-4 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
            <FontAwesomeIcon icon={faClock} className="size-3" />
            {formatCommentTimestamp(comment.timestampSeconds)}
          </div>
        )}
        <div className="space-y-4 text-sm text-foreground">
          {comment.body
            .split(/\r?\n/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean)
            .map((paragraph, index) => (
              <p key={`${comment.id}-paragraph-${index}`}>{formatCommentBody(paragraph)}</p>
            ))}
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground pt-0">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span>{comment.authorName}</span>
            <span aria-hidden>·</span>
            <time dateTime={postedDate.toISOString()}>{postedDateDisplay}</time>
          </div>
          <div className="flex items-center gap-2">
            {comment.status === 'pending' && (
              <StatusChip variant="warning">Pending approval</StatusChip>
            )}
            {comment.status === 'hidden' && <StatusChip variant="error">Hidden</StatusChip>}
            {comment.status === 'removed' && <StatusChip variant="error">Removed</StatusChip>}
            {slug && onRemove && onStatusChange && (
              <CommentActions
                comment={comment}
                onRemove={onRemove}
                onStatusChange={onStatusChange}
                slug={slug}
              />
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
