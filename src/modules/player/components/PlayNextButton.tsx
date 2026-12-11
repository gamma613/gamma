'use client';

import { IconButton, type IconButtonProps } from '@/components/buttons/IconButton';
import {
  IconTooltipButton,
  type IconTooltipButtonProps,
} from '@/components/buttons/IconTooltipButton';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import type { PlayerTrackId } from '../context/types';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

export type PlayNextIconButtonProps = Omit<IconButtonProps, 'icon' | 'label' | 'onClick'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.playNext.label
   */
  label?: string;
  /** Identifier of the track to insert at the front of the queue. */
  trackId: PlayerTrackId;
};

/**
 * Renders an icon-only button that queues `trackId` to play next,
 * automatically disabling itself if the track is already next in line.
 */
export function PlayNextIconButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.playNext.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: PlayNextIconButtonProps) {
  const actionProps = usePlayNextAction(trackId, disabled);

  return (
    <IconButton
      icon={PLAYER_ACTION_PRESENTATION.playNext.icon}
      label={label}
      type="button"
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

export type PlayNextIconTooltipButtonProps = Omit<
  IconTooltipButtonProps,
  'icon' | 'label' | 'onClick'
> & {
  /**
   * Tooltip text and accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.playNext.label
   */
  label?: string;
  /** Identifier of the track to insert at the front of the queue. */
  trackId: PlayerTrackId;
};

/**
 * Renders an icon-only button with a tooltip that queues `trackId` to play next,
 * automatically disabling itself if the track is already next in line.
 */
export function PlayNextIconTooltipButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.playNext.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: PlayNextIconTooltipButtonProps) {
  const actionProps = usePlayNextAction(trackId, disabled);

  return (
    <IconTooltipButton
      icon={PLAYER_ACTION_PRESENTATION.playNext.icon}
      label={label}
      type="button"
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

/**
 * Resolves shared queue state and handler for "play next" action buttons.
 */
function usePlayNextAction(trackId: PlayerTrackId, disabled?: boolean) {
  const { queue, queueNext } = usePlayerMain();

  return {
    disabled: Boolean(disabled) || queue[0] === trackId,
    onClick: () => queueNext(trackId),
  };
}
