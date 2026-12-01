'use client';

import { hasDistinctArtist } from '@/lib/music/hasDistinctArtist';
import { PlayInPlayerButton } from '../../../components/PlayInPlayerButton';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection, type PlaylistSectionItem } from './PlaylistSection';

// ----------------------------------------------------------------------

export function NowPlaying() {
  const { track } = usePlayerMain();
  const items: PlaylistSectionItem[] = track?.slug ? [{ trackId: track.slug }] : [];

  return (
    <PlaylistSection
      hideWhenEmpty
      itemKey="now-playing"
      items={items}
      itemsPerPage={1}
      renderActions={(trackId) => <PlayInPlayerButton slug={trackId} className="size-11" />}
      showArtist={hasDistinctArtist(track?.artist)}
      title="Now playing"
    />
  );
}
