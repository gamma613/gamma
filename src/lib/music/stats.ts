import { db } from '@/lib/db';
import { mediaStat, userMediaStat } from '@/lib/db/schema/track';
import { sql } from 'drizzle-orm';

/**
 * Atomically increments the download count for a music item (and per-user if `userId` is provided).
 */
export async function incrementDownloadCount(slug: string, userId?: string): Promise<void> {
  const globalUpdate = db
    .insert(mediaStat)
    .values({
      mediaSlug: slug,
      downloadCount: 1,
    })
    .onConflictDoUpdate({
      target: mediaStat.mediaSlug,
      set: {
        downloadCount: sql`${mediaStat.downloadCount} + 1`,
        updatedAt: sql`(unixepoch())`,
      },
    });

  if (!userId) {
    await globalUpdate;
    return;
  }

  const userUpdate = db
    .insert(userMediaStat)
    .values({
      userId,
      mediaSlug: slug,
      downloadCount: 1,
    })
    .onConflictDoUpdate({
      target: [userMediaStat.userId, userMediaStat.mediaSlug],
      set: {
        downloadCount: sql`${userMediaStat.downloadCount} + 1`,
        updatedAt: sql`(unixepoch())`,
      },
    });

  await Promise.all([globalUpdate, userUpdate]);
}

/**
 * Atomically increments total seconds listened for one or more music items (and per-user if `userId` is provided).
 */
export async function recordListenSeconds(
  items: ReadonlyArray<{ slug: string; seconds: number }>,
  userId?: string
): Promise<void> {
  const validItems = items.filter((item) => item.seconds > 0);
  if (validItems.length === 0) return;

  const queries = validItems.flatMap(({ slug, seconds }) => {
    const globalUpdate = db
      .insert(mediaStat)
      .values({
        mediaSlug: slug,
        listenSeconds: seconds,
      })
      .onConflictDoUpdate({
        target: mediaStat.mediaSlug,
        set: {
          listenSeconds: sql`${mediaStat.listenSeconds} + ${seconds}`,
          updatedAt: sql`(unixepoch())`,
        },
      });

    if (!userId) return [globalUpdate];

    const userUpdate = db
      .insert(userMediaStat)
      .values({
        userId,
        mediaSlug: slug,
        listenSeconds: seconds,
      })
      .onConflictDoUpdate({
        target: [userMediaStat.userId, userMediaStat.mediaSlug],
        set: {
          listenSeconds: sql`${userMediaStat.listenSeconds} + ${seconds}`,
          updatedAt: sql`(unixepoch())`,
        },
      });

    return [globalUpdate, userUpdate];
  });

  await Promise.all(queries);
}
