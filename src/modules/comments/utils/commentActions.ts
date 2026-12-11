import type { CommentModerationAction, CommentStatus } from '../types';

export interface CommentActionPermissions {
  isAdmin: boolean;
  isAuthor: boolean;
}

/** Returns the actions an actor may perform for a comment in its current state. */
export function getAvailableCommentActions(
  status: CommentStatus,
  permissions: CommentActionPermissions
): CommentModerationAction[] {
  const actions: CommentModerationAction[] = [];

  if (permissions.isAdmin && status === 'pending') actions.push('approve');
  if (permissions.isAdmin && (status === 'hidden' || status === 'removed')) actions.push('show');
  if (
    permissions.isAdmin &&
    (status === 'approved' || status === 'pending' || status === 'removed')
  ) {
    actions.push('hide');
  }
  if (permissions.isAuthor && status !== 'removed') actions.push('remove');
  if (permissions.isAdmin) actions.push('delete');

  return actions;
}

/** Returns the status produced by a moderation action, or null when it is not applicable. */
export function getCommentStatusAfterAction(
  action: CommentModerationAction,
  status: CommentStatus
): CommentStatus | null {
  if (action === 'approve' && status === 'pending') return 'approved';
  if (action === 'show' && (status === 'hidden' || status === 'removed')) return 'approved';
  if (
    action === 'hide' &&
    (status === 'approved' || status === 'pending' || status === 'removed')
  ) {
    return 'hidden';
  }
  if (action === 'remove' && status !== 'removed') return 'removed';
  return null;
}
