'use client';

import { Button, type PopoverMenuItem } from '@/components';
import { useMemo } from 'react';
import { PLAYER_ACTION_PRESENTATION } from '../../../actionPresentation';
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
          icon: PLAYER_ACTION_PRESENTATION.playNow.icon,
          id: 'play-now',
          label: PLAYER_ACTION_PRESENTATION.playNow.label,
          onSelect: () => playFromHistory(trackId),
          type: 'action',
        },
        {
          disabled: queue[0] === trackId,
          icon: PLAYER_ACTION_PRESENTATION.playNext.icon,
          id: 'play-next',
          label: PLAYER_ACTION_PRESENTATION.playNext.label,
          onSelect: () => queueNext(trackId, { removeFromHistory: true }),
          type: 'action',
        },
        {
          disabled: queue.includes(trackId),
          icon: PLAYER_ACTION_PRESENTATION.addToQueue.icon,
          id: 'enqueue',
          label: PLAYER_ACTION_PRESENTATION.addToQueue.label,
          onSelect: () => enqueue(trackId, { removeFromHistory: true }),
          type: 'action',
        },
        {
          icon: PLAYER_ACTION_PRESENTATION.remove.icon,
          id: 'remove',
          label: PLAYER_ACTION_PRESENTATION.remove.label,
          onSelect: () => removeHistoryAt(meta!),
          type: 'action',
        },
      ]}
      title="History"
    />
  );
}
