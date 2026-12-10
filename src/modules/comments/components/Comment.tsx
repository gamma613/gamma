'use client';

import {
  Card,
  CardContent,
  CardFooter,
  IconButton,
  PopoverMenu,
  StatusChip,
  type PopoverMenuItem,
} from '@/components';
import { useAuth } from '@/modules/auth';
import {
  faCheck,
  faClock,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { CommentModerationAction, MediaComment } from '../types';
import { formatCommentBody, formatCommentTimestamp } from '../utils';

// ----------------------------------------------------------------------

/** Renders a comment card */
export function Comment({
  comment,
  onModerate,
}: {
  comment: MediaComment;
  onModerate?: (commentId: string, action: CommentModerationAction) => Promise<void>;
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
            {onModerate && <CommentMenu comment={comment} onModerate={onModerate} />}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}

/** Shows available comment actions based on the current user's permissions. */
function CommentMenu({
  comment,
  onModerate,
}: {
  comment: MediaComment;
  onModerate: (commentId: string, action: CommentModerationAction) => Promise<void>;
}) {
  const { user } = useAuth();
  const canModerate = user?.isAdmin() ?? false;
  // Keep deletion separate so author-owned deletion can be added independently.
  const canDelete = canModerate;
  const menuItems: PopoverMenuItem[] = [];
  if (canModerate && comment.status === 'pending') {
    menuItems.push({
      id: 'approve',
      label: 'Approve',
      icon: faCheck,
      type: 'action',
      onSelect: () => onModerate(comment.id, 'approve'),
    });
  } else if (canModerate && comment.status === 'approved') {
    menuItems.push({
      id: 'hide',
      label: 'Hide',
      icon: faEyeSlash,
      type: 'action',
      onSelect: () => onModerate(comment.id, 'hide'),
    });
  } else if (canModerate && comment.status === 'hidden') {
    menuItems.push({
      id: 'show',
      label: 'Show',
      icon: faEye,
      type: 'action',
      onSelect: () => onModerate(comment.id, 'show'),
    });
  }
  if (canDelete) {
    if (menuItems.length > 0) {
      menuItems.push({ id: 'comment-moderation-separator', type: 'separator' });
    }
    menuItems.push({
      id: 'delete',
      label: 'Delete',
      icon: faTrash,
      type: 'action',
      onSelect: () => onModerate(comment.id, 'delete'),
    });
  }

  if (menuItems.length === 0) return null;

  return (
    <PopoverMenu
      align="start"
      items={menuItems}
      label="Manage comment"
      side="left"
      trigger={
        <IconButton
          icon={faEllipsisVertical}
          label="Manage comment"
          type="button"
          variant="ghost"
        />
      }
    />
  );
}
