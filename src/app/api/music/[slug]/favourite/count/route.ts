import { db } from '@/lib/db';
import { mediaFavourite } from '@/lib/db/schema';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { count, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

type RouteParams = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { slug } = await params;
  if (!getMusicItem(slug)) {
    return NextResponse.json({ error: 'Track not found.' }, { status: 404 });
  }

  const [result] = await db
    .select({ favouriteCount: count() })
    .from(mediaFavourite)
    .where(eq(mediaFavourite.mediaSlug, slug));

  return NextResponse.json(
    { favouriteCount: result?.favouriteCount ?? 0 },
    {
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}
