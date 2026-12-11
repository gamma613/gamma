import { faCircleXmark, faForwardStep, faPlay, faPlus } from '@fortawesome/free-solid-svg-icons';

/** Shared wording and icons for playlist actions. */
export const PLAYER_ACTION_PRESENTATION = {
  /** Adds a track to the end of the user's queue. */
  addToQueue: { icon: faPlus, label: 'Add to queue' },
  /** Moves a track to the front of the user's queue. */
  playNext: { icon: faForwardStep, label: 'Play next' },
  /** Starts playing a track immediately. */
  playNow: { icon: faPlay, label: 'Play now' },
  /** Removes a track from a list. */
  remove: { icon: faCircleXmark, label: 'Remove' },
} as const;
