import { auth } from '@/lib/auth';
import { SITE_CONFIG } from '@/lib/config';
import { db } from '@/lib/db';
import { mediaComment, user } from '@/lib/db/schema';
import { sendEmail } from '@/lib/email';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { ROUTES } from '@/lib/routes';
import { userIsAdmin } from '@/modules/auth/utils/userIsAdmin';
import { and, asc, desc, eq, or, sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

// ----------------------------------------------------------------------

const MAX_COMMENT_LENGTH = 2000;

async function notifyAdminOfPendingComment(params: {
  authorName: string;
  authorEmail: string;
  body: string;
  mediaSlug: string;
  mediaTitle: string;
  timestampSeconds: number | null;
}) {
  const adminEmail = process.env.ADMIN_EMAIL.trim();
  if (!adminEmail) return;

  const timestampLabel =
    params.timestampSeconds !== null
      ? ` at ${Math.floor(params.timestampSeconds / 60)}:${String(params.timestampSeconds % 60).padStart(2, '0')}`
      : '';

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://gamma613.ca';
  const mediaUrl = new URL(ROUTES.music(params.mediaSlug).root, siteUrl).toString();

  await sendEmail({
    to: adminEmail,
    subject: `New pending comment on "${params.mediaTitle}"`,
    html: [
      `<p><strong>${escapeHtml(params.authorName)}</strong> (${escapeHtml(params.authorEmail)}) left a comment on <a href="${escapeHtml(mediaUrl)}"><strong>${escapeHtml(params.mediaTitle)}</strong></a>${escapeHtml(timestampLabel)}:</p>`,
      `<blockquote>${escapeHtml(params.body)}</blockquote>`,
    ].join(''),
    errorLabel: 'admin comment notification',
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!getMusicItem(slug)) {
    return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
  }

  const session = await auth.api.getSession({ headers: await headers() });
  const currentUserId = session?.user?.id ?? null;
  const isAdmin = userIsAdmin(session);

  let visibilityFilter = eq(mediaComment.status, 'approved');
  if (isAdmin) {
    visibilityFilter =
      or(
        eq(mediaComment.status, 'approved'),
        eq(mediaComment.status, 'pending'),
        eq(mediaComment.status, 'hidden'),
        eq(mediaComment.status, 'removed')
      ) ?? visibilityFilter;
  } else if (currentUserId) {
    visibilityFilter =
      or(
        eq(mediaComment.status, 'approved'),
        and(eq(mediaComment.status, 'pending'), eq(mediaComment.userId, currentUserId))
      ) ?? visibilityFilter;
  }

  const rows = await db
    .select({
      id: mediaComment.id,
      mediaSlug: mediaComment.mediaSlug,
      body: mediaComment.body,
      timestampSeconds: mediaComment.timestampSeconds,
      status: mediaComment.status,
      createdAt: mediaComment.createdAt,
      userId: mediaComment.userId,
      authorName: user.name,
    })
    .from(mediaComment)
    .innerJoin(user, eq(mediaComment.userId, user.id))
    .where(and(eq(mediaComment.mediaSlug, slug), visibilityFilter))
    .orderBy(
      // Timestamped comments first (chronological), then non-timestamped (most-to-least recent)
      sql`CASE WHEN ${mediaComment.timestampSeconds} IS NULL THEN 1 ELSE 0 END`,
      asc(mediaComment.timestampSeconds),
      desc(mediaComment.createdAt)
    );

  return NextResponse.json({
    comments: rows,
    count: rows.length,
  });
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const item = getMusicItem(slug);
  if (!item) {
    return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const isAdmin = userIsAdmin(session);
  const adminBypassesApproval = isAdmin && SITE_CONFIG.comments.adminBypassApproval;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const rawBody =
    typeof payload === 'object' && payload !== null && 'body' in payload
      ? (payload as { body: unknown }).body
      : undefined;
  const rawTimestamp =
    typeof payload === 'object' && payload !== null && 'timestampSeconds' in payload
      ? (payload as { timestampSeconds: unknown }).timestampSeconds
      : undefined;

  if (typeof rawBody !== 'string') {
    return NextResponse.json({ error: 'Comment body is required.' }, { status: 400 });
  }

  const body = rawBody.trim();
  if (!body) {
    return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 });
  }
  if (body.length > MAX_COMMENT_LENGTH) {
    return NextResponse.json(
      { error: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.` },
      { status: 400 }
    );
  }

  let timestampSeconds: number | null = null;
  if (rawTimestamp !== undefined && rawTimestamp !== null) {
    if (typeof rawTimestamp !== 'number' || !Number.isFinite(rawTimestamp) || rawTimestamp < 0) {
      return NextResponse.json({ error: 'Invalid timestamp.' }, { status: 400 });
    }
    timestampSeconds = Math.floor(rawTimestamp);
  }

  const id = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);

  await db.insert(mediaComment).values({
    id,
    userId: session.user.id,
    mediaSlug: slug,
    body,
    timestampSeconds,
    status: adminBypassesApproval ? 'approved' : 'pending',
    createdAt: now,
    updatedAt: now,
  });

  if (!adminBypassesApproval) {
    void notifyAdminOfPendingComment({
      authorName: session.user.name || 'Listener',
      authorEmail: session.user.email,
      body,
      mediaSlug: slug,
      mediaTitle: item.title,
      timestampSeconds,
    });
  }

  return NextResponse.json(
    {
      comment: {
        id,
        mediaSlug: slug,
        body,
        timestampSeconds,
        status: adminBypassesApproval ? 'approved' : 'pending',
        createdAt: now,
        userId: session.user.id,
        authorName: session.user.name || 'You',
      },
    },
    { status: 201 }
  );
}
