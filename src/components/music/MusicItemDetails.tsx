import { DD, DL, DLRow, DT } from '@/components/DL';
import { formatDateYmd } from '@/lib/formatDate';
import type { MusicItem } from '@/lib/music/getMusicItem';
import { formatTrackTime } from '@/modules/player/utils';
import { GenreList } from './GenreList';

export function hasMusicItemDetails(item: MusicItem): boolean {
  const { bpm, bpm2, date, durationSeconds, genres, tags, type } = item;
  return Boolean(
    bpm != null ||
    bpm2 != null ||
    date != null ||
    durationSeconds != null ||
    genres?.some(Boolean) ||
    tags?.some((tag) => tag.trim()) ||
    type?.trim()
  );
}

export function MusicItemDetails({ item }: { item: MusicItem }) {
  const { bpm, bpm2, date, durationSeconds, genres, mixType, tags, type } = item;
  if (!hasMusicItemDetails(item)) return null;

  return (
    <DL variant="table">
      {/* BPM */}
      {bpm != null || bpm2 != null ? (
        <DLRow>
          <DT>BPM</DT>
          <DD>
            {bpm}
            {bpm != null && bpm2 != null ? ` — ${bpm2}` : null}
          </DD>
        </DLRow>
      ) : null}

      {/* Date */}
      {date != null ? (
        <DLRow>
          <DT>Released</DT>
          <DD>{formatDateYmd(date)}</DD>
        </DLRow>
      ) : null}

      {/* Type */}
      {type?.trim() ? (
        <DLRow>
          <DT>Type</DT>
          <DD>
            {type}
            {type === 'mix' && mixType?.trim() ? ` (${mixType})` : null}
          </DD>
        </DLRow>
      ) : null}

      {/* Duration */}
      {durationSeconds != null ? (
        <DLRow>
          <DT>Duration</DT>
          <DD>{formatTrackTime(durationSeconds)}</DD>
        </DLRow>
      ) : null}

      {/* Genres */}
      {genres?.some(Boolean) ? (
        <DLRow>
          <DT>Genres</DT>
          <DD>
            <GenreList genres={genres} layout="expanded" />
          </DD>
        </DLRow>
      ) : null}

      {/* Tags */}
      {tags?.some((tag) => tag.trim()) ? (
        <DLRow>
          <DT>Tags</DT>
          <DD>{tags.filter((tag) => tag.trim()).join(', ')}</DD>
        </DLRow>
      ) : null}
    </DL>
  );
}
