'use client';

import { IconButton, PopoverMenu, useToast, type PopoverMenuItem } from '@/components';
import { useAuth } from '@/modules/auth';
import {
  faCheck,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type { CommentModerationAction, CommentStatus, MediaComment } from '../types';

/** Provides permitted actions and handles updates for one comment. */
export function CommentActions({
  comment,
  onRemove,
  onStatusChange,
  slug,
}: {
  comment: MediaComment;
  onRemove: (commentId: string) => void;
  onStatusChange: (commentId: string, status: CommentStatus) => void;
  slug: string;
}) {
  const { user } = useAuth();
  const showToast = useToast();
  const canModerate = user?.isAdmin() ?? false;
  const canDelete = canModerate || user?.id === comment.userId;
  const menuItems: PopoverMenuItem[] = [];

  if (canModerate && comment.status === 'pending') {
    menuItems.push({
      id: 'approve',
      label: 'Approve',
      icon: faCheck,
      type: 'action',
      onSelect: () => runAction('approve'),
    });
  } else if (canModerate && comment.status === 'approved') {
    menuItems.push({
      id: 'hide',
      label: 'Hide',
      icon: faEyeSlash,
      type: 'action',
      onSelect: () => runAction('hide'),
    });
  } else if (canModerate && comment.status === 'hidden') {
    menuItems.push({
      id: 'show',
      label: 'Show',
      icon: faEye,
      type: 'action',
      onSelect: () => runAction('show'),
    });
  }

  if (canDelete) {
    menuItems.push({
      id: 'delete',
      label: 'Delete',
      icon: faTrash,
      type: 'action',
      onSelect: () => runAction('delete'),
    });
  }

  if (menuItems.length === 0) return null;

  async function runAction(action: CommentModerationAction): Promise<void> {
    try {
      const response = await fetch(
        `/api/music/${encodeURIComponent(slug)}/comments/${encodeURIComponent(comment.id)}`,
        {
          method: action === 'delete' ? 'DELETE' : 'PATCH',
          ...(action === 'delete'
            ? {}
            : {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action }),
              }),
        }
      );
      const data = (await response.json()) as { error?: string; status?: string };
      if (!response.ok) {
        throw new Error(data.error ?? 'Failed to update comment.');
      }

      if (action === 'delete') {
        onRemove(comment.id);
      } else if (isCommentStatus(data.status)) {
        onStatusChange(comment.id, data.status);
      }
    } catch (error) {
      console.error('Failed to update comment:', error);
      showToast({ title: 'Update failed', description: 'Please try again later' });
    }
  }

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

function isCommentStatus(status: string | undefined): status is CommentStatus {
  return (
    status === 'approved' || status === 'hidden' || status === 'pending' || status === 'rejected'
  );
}
