'use client';

import { IconButton, LoadingBar, PopoverMenu, useToast, type PopoverMenuItem } from '@/components';
import { useAuth } from '@/modules/auth';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import {
  faCheck,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';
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
  const [pendingAction, setPendingAction] = useState<CommentModerationAction | null>(null);
  const canModerate = user?.isAdmin();
  const canDelete = canModerate;
  const canRemove = user?.id === comment.userId && comment.status !== 'removed';
  const menuItems: PopoverMenuItem[] = [];
  const addAction = (action: CommentModerationAction, label: string, icon: IconProp) => {
    menuItems.push({
      disabled: pendingAction !== null,
      icon,
      id: action,
      label,
      onSelect: () => runAction(action),
      type: 'action',
    });
    if (pendingAction === action) {
      menuItems.push({
        content: (
          <div className="position-relative">
            <LoadingBar className="" />
          </div>
        ),
        id: `${action}-loading`,
        type: 'custom',
      });
    }
  };

  if (canModerate && comment.status === 'pending') {
    addAction('approve', 'Approve', faCheck);
  } else if (canModerate && comment.status === 'approved') {
    addAction('hide', 'Hide', faEyeSlash);
  } else if (canModerate && comment.status === 'hidden') {
    addAction('show', 'Show', faEye);
  }

  if (canRemove) {
    addAction('remove', 'Remove', faXmark);
  }

  if (canDelete) {
    addAction('delete', 'Delete', faTrash);
  }

  if (menuItems.length === 0) return null;

  async function runAction(action: CommentModerationAction): Promise<void> {
    if (pendingAction !== null) return;
    setPendingAction(action);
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
      } else if (action === 'remove' && canModerate) {
        onStatusChange(comment.id, 'removed');
      } else if (action === 'remove') {
        onRemove(comment.id);
      } else if (isCommentStatus(data.status)) {
        onStatusChange(comment.id, data.status);
      }
    } catch (error) {
      console.error('Failed to update comment:', error);
      showToast({ title: 'Update failed', description: 'Please try again later' });
    } finally {
      setPendingAction(null);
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
    status === 'approved' ||
    status === 'hidden' ||
    status === 'pending' ||
    status === 'removed' ||
    status === 'rejected'
  );
}
