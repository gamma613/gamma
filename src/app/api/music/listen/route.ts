import { auth } from '@/lib/auth';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { recordListenSeconds } from '@/lib/music/stats';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const ListenBatchSchema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        seconds: z.number().int().min(1).max(3600),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = ListenBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const validItems = parsed.data.items.filter((item) => Boolean(getMusicItem(item.slug)));
  if (validItems.length === 0) {
    return NextResponse.json({ ok: true });
  }

  try {
    const session = await auth.api.getSession({ headers: req.headers });
    await recordListenSeconds(validItems, session?.user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to record listen seconds:', error);
    return NextResponse.json({ error: 'Failed to record listen time' }, { status: 500 });
  }
}
