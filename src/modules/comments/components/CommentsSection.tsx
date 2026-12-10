'use client';

import {
  IconButton,
  LoadingBar,
  PopoverMenu,
  StatusChip,
  type PopoverMenuItem,
} from '@/components';
import { CommentButton } from '@/components/buttons/CommentButton';
import { useAuth } from '@/modules/auth';
import {
  faCheck,
  faClock,
  faEye,
  faEyeSlash,
  faGear,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useCommentsContext } from '../CommentsProvider';
import { useTrackComments } from '../useTrackComments';
import { formatCommentBody, formatCommentTimestamp } from '../utils';

export function CommentsSection({ slug, title }: { slug: string; title: string }) {
  const { initiateComment, moderateComment } = useCommentsContext();
  const { user } = useAuth();
  const { comments, isLoading, hasFetched, error } = useTrackComments(slug);
  const [moderationError, setModerationError] = useState<string | null>(null);
  const isAdmin = user?.isAdmin() ?? false;

  const runModeration = async (
    commentId: string,
    action: 'approve' | 'hide' | 'show' | 'delete'
  ) => {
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
    content = <p className="text-sm text-destructive">{error}</p>;
  } else if (comments.length === 0) {
    content = (
      <p className="text-sm text-muted-foreground">No comments yet. Be the first to comment!</p>
    );
  } else {
    content = (
      <>
        <ul className="space-y-4">
          {comments.map((comment) => {
            const menuItems: PopoverMenuItem[] = [];
            if (comment.status === 'pending') {
              menuItems.push({
                id: 'approve',
                label: 'Approve',
                icon: faCheck,
                type: 'action',
                onSelect: () => runModeration(comment.id, 'approve'),
              });
            } else if (comment.status === 'approved') {
              menuItems.push({
                id: 'hide',
                label: 'Hide',
                icon: faEyeSlash,
                type: 'action',
                onSelect: () => runModeration(comment.id, 'hide'),
              });
            } else if (comment.status === 'hidden') {
              menuItems.push({
                id: 'show',
                label: 'Show',
                icon: faEye,
                type: 'action',
                onSelect: () => runModeration(comment.id, 'show'),
              });
            }
            menuItems.push({ id: 'comment-moderation-separator', type: 'separator' });
            menuItems.push({
              id: 'delete',
              label: 'Delete',
              icon: faTrash,
              type: 'action',
              onSelect: () => runModeration(comment.id, 'delete'),
            });

            return (
              <li
                key={comment.id}
                id={`comment-${comment.id}`}
                className="scroll-mt-24 rounded-xl border border-border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {comment.timestampSeconds !== null ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                        <FontAwesomeIcon icon={faClock} className="size-3" />
                        {formatCommentTimestamp(comment.timestampSeconds)}
                      </span>
                    ) : null}
                    {comment.status === 'pending' ? (
                      <StatusChip variant="warning">Pending approval</StatusChip>
                    ) : null}
                    {comment.status === 'hidden' ? (
                      <StatusChip variant="error">Hidden</StatusChip>
                    ) : null}
                    {isAdmin ? (
                      <PopoverMenu
                        align="start"
                        className="min-w-40"
                        items={menuItems}
                        label={`Manage comment by ${comment.authorName}`}
                        side="bottom"
                        trigger={
                          <IconButton
                            className="size-5 p-0"
                            icon={faGear}
                            iconClassName="size-2.5"
                            label={`Manage comment by ${comment.authorName}`}
                            size="icon-xs"
                            variant="ghost"
                          />
                        }
                      />
                    ) : null}
                  </div>
                  <time
                    dateTime={new Date(comment.createdAt * 1000).toISOString()}
                    className="text-xs text-muted-foreground"
                  >
                    {new Date(comment.createdAt * 1000).toLocaleDateString()}
                  </time>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm text-foreground">
                  {formatCommentBody(comment.body)}
                </p>
                <div className="mt-3 text-sm font-bold">- {comment.authorName}</div>
              </li>
            );
          })}
        </ul>
        {moderationError ? (
          <p className="text-sm text-destructive" role="alert">
            {moderationError}
          </p>
        ) : null}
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
