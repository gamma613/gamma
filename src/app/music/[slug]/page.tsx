import { BackButton, DD, DL, DLRow, DT, PageWrapper } from '@/components';
import { ArtworkWithBlurFill } from '@/components/music/ArtworkWithBlurFill';
import { GenreList } from '@/components/music/GenreList';
import { MusicPageActions } from '@/components/music/MusicPageActions';
import { formatDateYmd } from '@/lib/formatDate';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { ROUTES } from '@/lib/routes';
import { formatTrackTime } from '@/modules/player/utils';
import { allMusic } from 'content-collections';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NOT_FOUND_TITLE } from '../../not-found';
import { MusicItemSections } from './MusicItemSections';

// ----------------------------------------------------------------------

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allMusic.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getMusicItem(slug);
  const description = item?.description?.trim() || item?.content?.trim() || '';

  return {
    alternates: item ? { canonical: ROUTES.music(slug).root } : undefined,
    description,
    openGraph: item
      ? {
          description,
          images: [{ alt: `Artwork for ${item.title}`, url: ROUTES.music(slug).art('cover') }],
          title: `${item.artist ? `${item.artist} — ` : ''}${item.title}`,
          type: 'music.song',
          url: ROUTES.music(slug).root,
        }
      : undefined,
    title: item?.title ?? NOT_FOUND_TITLE,
    twitter: item
      ? {
          card: 'summary_large_image',
          description,
          images: [ROUTES.music(slug).art('cover')],
          title: `${item.artist ? `${item.artist} — ` : ''}${item.title}`,
        }
      : undefined,
  };
}

export default async function MusicItemPage({ params }: Props) {
  const { slug } = await params;
  const item = getMusicItem(slug);
  if (!item) notFound();

  const released = formatDateYmd(item.date);
  const details = (
    <DL variant="table">
      <DLRow>
        <DT>BPM</DT>
        <DD>
          {item.bpm}
          {item.bpm2 && ` — ${item.bpm2}`}
        </DD>
      </DLRow>

      <DLRow>
        <DT>Released</DT>
        <DD>{released}</DD>
      </DLRow>

      <DLRow>
        <DT>Type</DT>
        <DD>
          {item.type}
          {item.type === 'mix' && item.mixType ? ` (${item.mixType})` : null}
        </DD>
      </DLRow>

      {item.durationSeconds != null ? (
        <DLRow>
          <DT>Duration</DT>
          <DD>{formatTrackTime(item.durationSeconds)}</DD>
        </DLRow>
      ) : null}

      {item.genres?.length ? (
        <DLRow>
          <DT>Genres</DT>
          <DD>
            <GenreList genres={item.genres} layout="expanded" />
          </DD>
        </DLRow>
      ) : null}

      {item.tags?.length ? (
        <DLRow>
          <DT>Tags</DT>
          <DD>{item.tags.join(', ')}</DD>
        </DLRow>
      ) : null}
    </DL>
  );

  return (
    <PageWrapper>
      <BackButton />

      <ArtworkWithBlurFill src={ROUTES.music(slug).art('cover')} />

      <h1 className="text-2xl font-semibold sm:text-3xl mt-3">
        <span className="block">{item.title}</span>
        {item.artist ? (
          <span className="mt-1 block text-lg font-normal text-muted-foreground sm:text-xl">
            {item.artist}
          </span>
        ) : null}
      </h1>

      <MusicPageActions
        artist={item.artist ?? ''}
        className="mt-6"
        title={item.title}
        slug={slug}
      />

      <MusicItemSections
        className="mt-3"
        details={details}
        description={item.content || item.description}
        tracklist={item.tracklist}
      />
    </PageWrapper>
  );
}
