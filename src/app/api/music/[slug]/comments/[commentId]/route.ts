import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { mediaComment } from '@/lib/db/schema';
import { userIsAdmin } from '@/modules/auth/utils/userIsAdmin';
import type { CommentModerationAction, CommentStatus } from '@/modules/comments/types';
import {
  getAvailableCommentActions,
  getCommentStatusAfterAction,
} from '@/modules/comments/utils/commentActions';
import { and, eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

type RouteContext = { params: Promise<{ slug: string; commentId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { slug, commentId } = await context.params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const action =
    typeof payload === 'object' && payload !== null && 'action' in payload
      ? (payload as { action: unknown }).action
      : undefined;
  if (action !== 'approve' && action !== 'hide' && action !== 'show' && action !== 'remove') {
    return NextResponse.json({ error: 'Invalid moderation action.' }, { status: 400 });
  }

  const [comment] = await db
    .select({ id: mediaComment.id, status: mediaComment.status, userId: mediaComment.userId })
    .from(mediaComment)
    .where(and(eq(mediaComment.id, commentId), eq(mediaComment.mediaSlug, slug)))
    .limit(1);

  if (!comment) {
    return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
  }

  const status = comment.status as CommentStatus;
  const isAdmin = userIsAdmin(session);
  const availableActions = getAvailableCommentActions(status, {
    isAdmin,
    isAuthor: session.user.id === comment.userId,
  });
  if (!availableActions.includes(action as CommentModerationAction)) {
    return NextResponse.json(
      { error: 'This action is not allowed for this comment.' },
      { status: 403 }
    );
  }

  const nextStatus = getCommentStatusAfterAction(action as CommentModerationAction, status);
  if (!nextStatus) {
    return NextResponse.json({ error: 'Comment status has changed.' }, { status: 409 });
  }

  await db
    .update(mediaComment)
    .set({ status: nextStatus, updatedAt: Math.floor(Date.now() / 1000) })
    .where(and(eq(mediaComment.id, commentId), eq(mediaComment.mediaSlug, slug)));

  return NextResponse.json({ status: nextStatus });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { slug, commentId } = await context.params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!userIsAdmin(session)) {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const [comment] = await db
    .select({ status: mediaComment.status })
    .from(mediaComment)
    .where(and(eq(mediaComment.id, commentId), eq(mediaComment.mediaSlug, slug)))
    .limit(1);
  if (!comment) {
    return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
  }
  if (
    !getAvailableCommentActions(comment.status as CommentStatus, {
      isAdmin: true,
      isAuthor: false,
    }).includes('delete')
  ) {
    return NextResponse.json(
      { error: 'This action is not allowed for this comment.' },
      { status: 403 }
    );
  }

  const result = await db
    .delete(mediaComment)
    .where(and(eq(mediaComment.id, commentId), eq(mediaComment.mediaSlug, slug)))
    .returning({ id: mediaComment.id });

  if (result.length === 0) {
    return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
