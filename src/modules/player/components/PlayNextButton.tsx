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

export function PlayNextButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.playNext.label,
  trackId,
  variant = 'ghost',
  ...buttonProps
}: Props) {
  const { queue, queueNext } = usePlayerMain();
  const isAlreadyNext = queue[0] === trackId;

  return (
    <IconButton
      disabled={disabled || isAlreadyNext}
      icon={PLAYER_ACTION_PRESENTATION.playNext.icon}
      label={label}
      onClick={() => queueNext(trackId)}
      type="button"
      variant={variant}
      {...buttonProps}
    />
  );
}
