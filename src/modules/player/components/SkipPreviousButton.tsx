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

type SkipPreviousIconButtonProps = Omit<IconButtonProps, 'icon' | 'label' | 'onClick'> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.skipPrevious.label
   */
  label?: string;
};

/**
 * Renders an icon-only button that navigates playback to the previous track,
 * automatically disabling itself when player controls are not ready, no track is
 * loaded, or there is no prior track in history.
 */
export function SkipPreviousIconButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.skipPrevious.label,
  ...buttonProps
}: SkipPreviousIconButtonProps) {
  const actionProps = useSkipPreviousAction(disabled);

  return (
    <IconButton
      icon={PLAYER_ACTION_PRESENTATION.skipPrevious.icon}
      label={label}
      type="button"
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

type SkipPreviousIconTooltipButtonProps = Omit<
  IconTooltipButtonProps,
  'icon' | 'label' | 'onClick'
> & {
  /**
   * Accessible name (`aria-label`) for the button.
   * @default PLAYER_ACTION_PRESENTATION.skipPrevious.label
   */
  label?: string;
};

/**
 * Renders an icon-only button with a tooltip that navigates playback to the previous track,
 * automatically disabling itself when player controls are not ready, no track is
 * loaded, or there is no prior track in history.
 */
export function SkipPreviousIconTooltipButton({
  disabled,
  label = PLAYER_ACTION_PRESENTATION.skipPrevious.label,
  tooltipContentProps,
  ...buttonProps
}: SkipPreviousIconTooltipButtonProps) {
  const actionProps = useSkipPreviousAction(disabled);

  return (
    <IconTooltipButton
      icon={PLAYER_ACTION_PRESENTATION.skipPrevious.icon}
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
 * Resolves shared playback state and handler for "previous track" control buttons.
 */
function useSkipPreviousAction(disabled?: boolean) {
  const { isReady } = usePlayerControlsReady();
  const { history, playPrevious, track } = usePlayerMain();

  const currentSlug = track?.slug ?? null;
  const hasHistory = Boolean(currentSlug) && history.some((h) => h.trackId !== currentSlug);
  const isDisabled = Boolean(disabled) || !isReady || !track || !hasHistory;

  return {
    disabled: isDisabled,
    onClick: () => {
      if (isDisabled) return;
      trackEvent('now_playing_control_click', { control: 'back' });
      playPrevious();
    },
  };
}
