import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { mediaFavourite } from '@/lib/db/schema';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

type RouteParams = { params: Promise<{ slug: string }> };

async function getContext(request: Request, params: RouteParams['params']) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return {
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  const { slug } = await params;
  if (!getMusicItem(slug)) {
    return { response: NextResponse.json({ error: 'Track not found.' }, { status: 404 }) };
  }

  return { mediaSlug: slug, userId: session.user.id };
}

export async function GET(request: Request, { params }: RouteParams) {
  const context = await getContext(request, params);
  if ('response' in context) return context.response;

  const [favourite] = await db
    .select({ id: mediaFavourite.id })
    .from(mediaFavourite)
    .where(
      and(
        eq(mediaFavourite.userId, context.userId),
        eq(mediaFavourite.mediaSlug, context.mediaSlug)
      )
    )
    .limit(1);

  return NextResponse.json({ isFavourite: Boolean(favourite) });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const context = await getContext(request, params);
  if ('response' in context) return context.response;

  await db
    .insert(mediaFavourite)
    .values({
      id: crypto.randomUUID(),
      mediaSlug: context.mediaSlug,
      userId: context.userId,
    })
    .onConflictDoNothing();

  return NextResponse.json({ isFavourite: true });
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const context = await getContext(request, params);
  if ('response' in context) return context.response;

  await db
    .delete(mediaFavourite)
    .where(
      and(
        eq(mediaFavourite.userId, context.userId),
        eq(mediaFavourite.mediaSlug, context.mediaSlug)
      )
    );

  return NextResponse.json({ isFavourite: false });
}
