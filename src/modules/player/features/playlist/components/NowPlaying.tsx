'use client';

import { PopoverMenuItem } from '@/components';
import { trackEvent } from '@/lib/analytics';
import { usePlayerControlsReady } from '@/modules/player/context/usePlayerControlsReady';
import { faBackwardStep, faForwardStep, faPause, faPlay } from '@fortawesome/free-solid-svg-icons';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { PlaylistSection, type PlaylistSectionItem } from './PlaylistSection';

// ----------------------------------------------------------------------

export function NowPlaying() {
  const { history, playNext, playPrevious, playing, toggle, track } = usePlayerMain();
  const currentSlug = track?.slug ?? null;
  const { isReady } = usePlayerControlsReady();
  const hasPreviousTrack =
    Boolean(currentSlug) && history.some((entry) => entry.trackId !== currentSlug);
  const controlsDisabled = !isReady || !track;
  const items: PlaylistSectionItem[] = track?.slug ? [{ trackId: track.slug }] : [];

  return (
    <PlaylistSection
      itemKey="now-playing"
      items={items}
      itemsPerPage={1}
      renderMenuItems={(): PopoverMenuItem[] => [
        // Play / pause
        {
          closeOnSelect: false,
          disabled: controlsDisabled,
          icon: playing ? faPause : faPlay,
          id: 'current-track-play-pause',
          label: playing ? 'Pause' : 'Play',
          onSelect: () => {
            if (controlsDisabled) return;
            trackEvent('now_playing_control_click', { control: playing ? 'pause' : 'play' });
            toggle();
          },
          type: 'action',
        },

        // Previous
        {
          closeOnSelect: false,
          disabled: controlsDisabled || !hasPreviousTrack,
          icon: faBackwardStep,
          id: 'current-track-previous',
          label: 'Previous track',
          onSelect: () => {
            if (controlsDisabled || !hasPreviousTrack) return;
            trackEvent('now_playing_control_click', { control: 'back' });
            playPrevious();
          },
          type: 'action',
        },

        // Next
        {
          closeOnSelect: false,
          disabled: controlsDisabled,
          icon: faForwardStep,
          id: 'current-track-next',
          label: 'Next track',
          onSelect: () => {
            if (controlsDisabled) return;
            trackEvent('now_playing_control_click', { control: 'forward' });
            playNext({ preservePlaying: true });
          },
          type: 'action',
        },
      ]}
      // renderActions={(trackId) => <PlayInPlayerButton slug={trackId} className="size-11" />}
      title="Now playing"
    />
  );
}
