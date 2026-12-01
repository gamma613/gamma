'use client';

import { TitleArtist, TitleArtistProps } from '@/components';
import { hasDistinctArtist } from '@/lib/music/hasDistinctArtist';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

type TrackTitleArtistProps = Omit<TitleArtistProps, 'artist' | 'title'>;

export function TrackTitleArtist({ ...props }: TrackTitleArtistProps) {
  const { track } = usePlayerMain();
  if (!track) return null;

  const artist = hasDistinctArtist(track.artist) ? track.artist : undefined;
  return <TitleArtist artist={artist} title={track.title} {...props} />;
}
