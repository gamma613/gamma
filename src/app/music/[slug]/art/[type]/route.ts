import { createHash } from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'path';
import { resolveMusicArtFile } from '@/lib/music/resolveAsset';
import { imageContentTypeFromExt, MUSIC_ART_TYPES, type MusicArtType } from '@/lib/music/supported';
import { NextResponse } from 'next/server';

// ----------------------------------------------------------------------

/** Configuration */
const CONFIG = {
  art: {
    cover: {
      fallback: 'public/music/default-cover.jpg',
    },
  } satisfies Record<
    MusicArtType,
    {
      fallback: string;
    }
  >,
  debug: false,
};

// ----------------------------------------------------------------------

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string; type: string }> }
) {
  const { slug, type } = await params;

  // Validate art type
  if (!MUSIC_ART_TYPES.includes(type as MusicArtType)) {
    return new NextResponse('Invalid art type', { status: 400 });
  }

  const artConfig = CONFIG.art[type as MusicArtType];
  if (!artConfig) {
    return new NextResponse('Invalid art type', { status: 400 });
  }

  // Try to get art
  try {
    const imageFile = await resolveMusicArtFile(slug, type as MusicArtType);
    if (!imageFile) throw new Error(`No ${type} art found for ${slug}`);

    return await renderImage(imageFile, req);
  } catch (err) {
    CONFIG.debug && console.log(err);
    // Try fallback cover
    try {
      const fallbackImageFile = path.join(
        /*turbopackIgnore: true*/ process.cwd(),
        artConfig.fallback
      );
      return await renderImage(fallbackImageFile, req);
    } catch (err2) {
      CONFIG.debug && console.log(err2);
      // Final fallback - 404
      return new NextResponse('Not found', { status: 404 });
    }
  }
}

async function renderImage(filePath: string, req: Request) {
  const image = await fsp.readFile(filePath);
  const ext = filePath.split('.').pop()!;
  const etag = `"${createHash('sha256').update(image).digest('hex')}"`;
  const headers = new Headers({
    'Cache-Control':
      process.env.NODE_ENV === 'development' ? 'no-store' : 'public, max-age=0, must-revalidate',
    'Content-Type': imageContentTypeFromExt(ext),
    ETag: etag,
  });

  const ifNoneMatch = req.headers.get('if-none-match');
  const isNotModified =
    ifNoneMatch === '*' ||
    ifNoneMatch?.split(',').some((candidate) => candidate.trim().replace(/^W\//, '') === etag);
  if (isNotModified) {
    return new NextResponse(null, { headers, status: 304 });
  }

  return new NextResponse(image, { headers });
}
