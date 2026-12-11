'use client';

import { type PopoverMenuItem } from '@/components';
import { faForwardStep, faPlay, faPlus } from '@fortawesome/free-solid-svg-icons';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection } from './PlaylistSection';

// ----------------------------------------------------------------------

export function OnDeck({ itemsPerPage = 10 }: { itemsPerPage?: number }) {
  const { onDeck, playId, queue, queueNext, enqueue } = usePlayerMain();

  return (
    <PlaylistSection
      hideWhenEmpty
      itemKey="on-deck"
      items={onDeck.map((trackId) => ({ trackId }))}
      itemsPerPage={itemsPerPage}
      listClassName="space-y-2 sm:space-y-3 lg:space-y-4"
      renderMenuItems={(trackId, { isCurrent }): PopoverMenuItem[] =>
        isCurrent
          ? []
          : [
              {
                icon: faPlay,
                id: 'play-now',
                label: 'Play now',
                onSelect: () => playId(trackId),
                type: 'action',
              },
              {
                disabled: queue[0] === trackId,
                icon: faForwardStep,
                id: 'play-next',
                label: 'Play next',
                onSelect: () => queueNext(trackId),
                type: 'action',
              },
              {
                disabled: queue.includes(trackId),
                icon: faPlus,
                id: 'enqueue',
                label: 'Enqueue',
                onSelect: () => enqueue(trackId),
                type: 'action',
              },
            ]
      }
      title="Autoplay"
    />
  );
}
