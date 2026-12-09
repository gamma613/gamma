import { BackButton, PageWrapper } from '@/components';
import { ArtworkWithBlurFill } from '@/components/music/ArtworkWithBlurFill';
import { MusicPageActions } from '@/components/music/MusicPageActions';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { ROUTES } from '@/lib/routes';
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

      <MusicItemSections className="my-3" item={item} />
    </PageWrapper>
  );
}
