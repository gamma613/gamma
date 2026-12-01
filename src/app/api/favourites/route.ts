import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { mediaFavourite } from '@/lib/db/schema';
import { allMusic } from 'content-collections';
import { count, inArray, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

type MusicFavourite = {
  favouriteCount: number;
  isFavourite: boolean;
};

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id ?? '';
  const musicSlugs = allMusic.map((item) => item.slug);
  const records = new Map<string, MusicFavourite>(
    musicSlugs.map((slug) => [slug, { favouriteCount: 0, isFavourite: false }])
  );

  if (musicSlugs.length > 0) {
    const rows = await db
      .select({
        favouriteCount: count(),
        isFavourite: sql<number>`max(case when ${mediaFavourite.userId} = ${userId} then 1 else 0 end)`,
        mediaSlug: mediaFavourite.mediaSlug,
      })
      .from(mediaFavourite)
      .where(inArray(mediaFavourite.mediaSlug, musicSlugs))
      .groupBy(mediaFavourite.mediaSlug);

    for (const row of rows) {
      records.set(row.mediaSlug, {
        favouriteCount: row.favouriteCount,
        isFavourite: row.isFavourite > 0,
      });
    }
  }

  return NextResponse.json(
    {
      items: Array.from(records, ([slug, favourite]) => ({ slug, ...favourite })),
    },
    { headers: { 'Cache-Control': 'private, no-store' } }
  );
}
