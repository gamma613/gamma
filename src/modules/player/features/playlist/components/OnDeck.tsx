'use client';

import { type PopoverMenuItem } from '@/components';
import { PLAYER_ACTION_PRESENTATION } from '../../../actionPresentation';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection } from './PlaylistSection';

// ----------------------------------------------------------------------

export function OnDeck({ itemsPerPage = 10 }: { itemsPerPage?: number }) {
  const { onDeck, playId, queue, queueNext, enqueue } = usePlayerMain();

  return (
    <PlaylistSection
      itemKey="on-deck"
      items={onDeck.map((trackId) => ({ trackId }))}
      itemsPerPage={itemsPerPage}
      listClassName="space-y-2 sm:space-y-3 lg:space-y-4"
      renderMenuItems={(trackId, { isCurrent }): PopoverMenuItem[] =>
        isCurrent
          ? []
          : [
              {
                icon: PLAYER_ACTION_PRESENTATION.playNow.icon,
                id: 'play-now',
                label: PLAYER_ACTION_PRESENTATION.playNow.label,
                onSelect: () => playId(trackId),
                type: 'action',
              },
              {
                disabled: queue[0] === trackId,
                icon: PLAYER_ACTION_PRESENTATION.playNext.icon,
                id: 'play-next',
                label: PLAYER_ACTION_PRESENTATION.playNext.label,
                onSelect: () => queueNext(trackId),
                type: 'action',
              },
              {
                disabled: queue.includes(trackId),
                icon: PLAYER_ACTION_PRESENTATION.addToQueue.icon,
                id: 'enqueue',
                label: PLAYER_ACTION_PRESENTATION.addToQueue.label,
                onSelect: () => enqueue(trackId),
                type: 'action',
              },
            ]
      }
      title="Autoplay"
    />
  );
}
