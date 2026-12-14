'use client';

import { IconButton, type IconButtonProps } from '@/components/buttons/IconButton';
import {
  IconTooltipButton,
  type IconTooltipButtonProps,
} from '@/components/buttons/IconTooltipButton';
import { trackEvent } from '@/lib/analytics';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import { usePlayerControlsReady } from '../context/usePlayerControlsReady';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

type SkipNextIconButtonProps = Omit<IconButtonProps, 'icon' | 'label' | 'onClick'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.skipNext.label
   */
  label?: string;
};

/**
 * Renders an icon-only button that advances playback to the next track,
 * automatically disabling itself when player controls are not ready or no track is loaded.
 */
export function SkipNextIconButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.skipNext.label,
  ...buttonProps
}: SkipNextIconButtonProps) {
  const actionProps = useSkipNextAction(disabled);

  return (
    <IconButton
      icon={PLAYER_ACTION_PRESENTATION.skipNext.icon}
      label={label}
      type="button"
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

type SkipNextIconTooltipButtonProps = Omit<IconTooltipButtonProps, 'icon' | 'label' | 'onClick'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.skipNext.label
   */
  label?: string;
};

/**
 * Renders an icon-only button with a tooltip that advances playback to the next track,
 * automatically disabling itself when player controls are not ready or no track is loaded.
 */
export function SkipNextIconTooltipButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.skipNext.label,
  tooltipContentProps,
  ...buttonProps
}: SkipNextIconTooltipButtonProps) {
  const actionProps = useSkipNextAction(disabled);

  return (
    <IconTooltipButton
      icon={PLAYER_ACTION_PRESENTATION.skipNext.icon}
      label={label}
      tooltipContentProps={{ side: 'top', ...tooltipContentProps }}
      type="button"
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

/**
 * Resolves shared playback state and handler for "next track" control buttons.
 */
function useSkipNextAction(disabled?: boolean) {
  const { isReady } = usePlayerControlsReady();
  const { playNext, track } = usePlayerMain();

  const isDisabled = Boolean(disabled) || !isReady || !track;

  return {
    disabled: isDisabled,

    onClick: () => {
      if (isDisabled) return;
      trackEvent('now_playing_control_click', { control: 'forward' });
      playNext({ preservePlaying: true });
    },
  };
}
