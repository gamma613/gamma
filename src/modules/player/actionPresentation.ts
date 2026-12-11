import { SvgColor } from '@/components/Icons';
import { faCircleXmark, faPlay } from '@fortawesome/free-solid-svg-icons';
import { createElement } from 'react';

// ----------------------------------------------------------------------

/** Shared wording and icons for playlist actions. */
export const PLAYER_ACTION_PRESENTATION = {
  /** Adds a track to the end of the user's queue. */
  addToQueue: {
    icon: createElement(SvgColor, { src: '/icons/player/enqueue.svg' }),
    label: 'Add to queue',
  },
  /** Moves a track to the front of the user's queue. */
  playNext: {
    icon: createElement(SvgColor, { src: '/icons/player/play-next.svg' }),
    label: 'Play next',
  },
  /** Starts playing a track immediately. */
  playNow: { icon: faPlay, label: 'Play now' },
  /** Removes a track from a list. */
  remove: { icon: faCircleXmark, label: 'Remove' },
} as const;
