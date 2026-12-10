import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { auth } from '@/lib/auth';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { getR2AudioUrl } from '@/lib/music/r2Audio';
import { resolveMusicAudioFile } from '@/lib/music/resolveAsset';
import { incrementDownloadCount } from '@/lib/music/stats';
import { audioContentTypeFromExt } from '@/lib/music/supported';
import { NextResponse } from 'next/server';

// ----------------------------------------------------------------------

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const isDownload = new URL(req.url).searchParams.get('download') === '1';

  // Downloads require auth
  let downloadUserId: string | undefined;
  if (isDownload) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    downloadUserId = session.user.id;
  }

  try {
    const item = getMusicItem(slug);
    if (!item) throw new Error(`Music item not found: ${slug}`);
    const filename = `${item.artist ? `${item.artist} - ` : ''}${item.title || slug}.mp3`;
    const contentDisposition = isDownload ? createAttachmentDisposition(filename) : undefined;

    if (isDownload && !req.headers.get('range')) {
      try {
        await incrementDownloadCount(slug, downloadUserId);
      } catch (error) {
        console.error('Failed to increment download count:', error);
      }
    }

    if (process.env.MEDIA_STORAGE === 'r2') {
      // Redirect so audio bytes stream directly from R2, never through Vercel.
      return NextResponse.redirect(getR2AudioUrl(slug, contentDisposition), {
        status: 307,
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }

    const audioFile = await resolveMusicAudioFile(slug);
    if (!audioFile) throw new Error(`Audio not found: ${slug}`);

    const ext = path.extname(audioFile).replace('.', '').toLowerCase();
    const contentType = audioContentTypeFromExt(ext);

    const stat = await fsp.stat(audioFile);
    const fileSize = stat.size;

    const range = req.headers.get('range');

    if (!range) {
      const stream = fs.createReadStream(audioFile);

      return new NextResponse(stream as unknown as BodyInit, {
        headers: {
          'Content-Type': contentType,
          'Content-Length': fileSize.toString(),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=300, s-maxage=1800, stale-while-revalidate=604800',
          ...(contentDisposition ? { 'Content-Disposition': contentDisposition } : {}),
        },
      });
    }

    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

    const chunkSize = end - start + 1;

    const stream = fs.createReadStream(audioFile, { start, end });

    return new NextResponse(stream as unknown as BodyInit, {
      status: 206,
      headers: {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize.toString(),
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=300, s-maxage=1800, stale-while-revalidate=604800',
        ...(contentDisposition ? { 'Content-Disposition': contentDisposition } : {}),
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}

function createAttachmentDisposition(filename: string) {
  const fallback = filename.replace(/[\r\n"\\]/g, '_').replace(/[^\x20-\x7E]/g, '_');
  const encoded = encodeURIComponent(filename).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
