'use client';

import { IconButton, IconButtonProps } from '@/components/buttons/IconButton';
import { IconTooltipButton, IconTooltipButtonProps } from '@/components/buttons/IconTooltipButton';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import type { PlayerTrackId } from '../context/types';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

type EnqueueIconButtonProps = Omit<IconButtonProps, 'onClick' | 'icon' | 'label'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.addToQueue.label
   */
  label?: string;
  /** Identifier of the track to append to the queue. */
  trackId: PlayerTrackId;
};

/**
 * Renders an icon-only button that appends `trackId` to the playback queue,
 * automatically disabling itself if the track is already queued.
 */
export function EnqueueIconButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.addToQueue.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: EnqueueIconButtonProps) {
  const actionProps = useEnqueueAction(trackId, disabled);

  return (
    <IconButton
      icon={PLAYER_ACTION_PRESENTATION.addToQueue.icon}
      label={label}
      type="button"
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

type EnqueueIconTooltipButtonProps = Omit<IconTooltipButtonProps, 'onClick' | 'icon' | 'label'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.addToQueue.label
   */
  label?: string;
  /** Identifier of the track to append to the queue. */
  trackId: PlayerTrackId;
};

/**
 * Renders an icon-only button with a tooltip that appends `trackId` to the
 * playback queue, automatically disabling itself if the track is already
 * queued.
 */
export function EnqueueIconTooltipButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.addToQueue.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: EnqueueIconTooltipButtonProps) {
  const actionProps = useEnqueueAction(trackId, disabled);

  return (
    <IconTooltipButton
      icon={PLAYER_ACTION_PRESENTATION.addToQueue.icon}
      label={label}
      type="button"
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

/** Resolves shared enqueue state and handler for track queue action buttons.*/
function useEnqueueAction(trackId: PlayerTrackId, disabled?: boolean) {
  const { enqueue, queue } = usePlayerMain();

  return {
    disabled: disabled || queue.includes(trackId),
    onClick: () => enqueue(trackId),
  };
}
