'use client';

import { Button, type PopoverMenuItem } from '@/components';
import { faCircleXmark, faForwardStep, faPlay, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useMemo } from 'react';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection } from './PlaylistSection';

// ----------------------------------------------------------------------

export function History({ itemsPerPage = 10 }: { itemsPerPage?: number }) {
  const {
    clearHistory,
    enqueue,
    history,
    playFromHistory,
    queue,
    queueNext,
    removeHistoryAt,
    track,
  } = usePlayerMain();

  const entries = useMemo(() => {
    const currentSlug = track?.slug ?? null;
    return history
      .map((h, index) => ({ id: h.trackId, index }))
      .filter((x) => x.id !== currentSlug);
  }, [history, track?.slug]);

  return (
    <PlaylistSection
      empty={<p className="rf-sm text-muted-foreground">Nothing played yet.</p>}
      headerRight={
        history.length > 0 ? (
          <Button type="button" variant="ghost" size="sm" onClick={clearHistory}>
            Clear
          </Button>
        ) : null
      }
      itemKey="history"
      items={entries.map(({ id, index }) => ({ trackId: id, meta: index }))}
      itemsPerPage={itemsPerPage}
      renderMenuItems={(trackId, { meta }): PopoverMenuItem[] => [
        {
          icon: faPlay,
          id: 'play-now',
          label: 'Play now',
          onSelect: () => playFromHistory(trackId),
          type: 'action',
        },
        {
          disabled: queue[0] === trackId,
          icon: faForwardStep,
          id: 'play-next',
          label: 'Play next',
          onSelect: () => queueNext(trackId, { removeFromHistory: true }),
          type: 'action',
        },
        {
          disabled: queue.includes(trackId),
          icon: faPlus,
          id: 'enqueue',
          label: 'Enqueue',
          onSelect: () => enqueue(trackId, { removeFromHistory: true }),
          type: 'action',
        },
        {
          icon: faCircleXmark,
          id: 'remove',
          label: 'Remove',
          onSelect: () => removeHistoryAt(meta!),
          type: 'action',
        },
      ]}
      title="History"
    />
  );
}
