'use client';

import { IconButton, IconButtonProps } from '@/components/buttons/IconButton';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import type { PlayerTrackId } from '../context/types';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

type Props = Omit<IconButtonProps, 'onClick' | 'icon' | 'label'> & {
  label?: string;
  trackId: PlayerTrackId;
};

export function EnqueueButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.addToQueue.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: Props) {
  const { queue, enqueue } = usePlayerMain();
  const isAlreadyQueued = queue.includes(trackId);

  return (
    <IconButton
      disabled={disabled || isAlreadyQueued}
      icon={PLAYER_ACTION_PRESENTATION.addToQueue.icon}
      label={label}
      onClick={() => enqueue(trackId)}
      type="button"
      variant={variant}
      {...buttonProps}
    />
  );
}
