'use client';

import { ButtonVariant } from '@/components';
import { IconButton, type IconButtonProps } from '@/components/buttons/IconButton';
import {
  IconTooltipButton,
  type IconTooltipButtonProps,
} from '@/components/buttons/IconTooltipButton';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import { usePlayerControlsReady } from '../context/usePlayerControlsReady';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

interface PlayToggleSharedProps {
  /**
   * Accessible name (`aria-label`) override. Defaults to `'Pause'` when playing
   * and `'Play'` when paused.
   * @default 'Play' | 'Pause'
   */
  label?: string;
  /**
   * Applies a subtle pulse animation to the play icon while playback is paused.
   * @default false
   */
  pulseWhenPaused?: boolean;
  /**
   * Controls the button's visual treatment.
   * @default "primary"
   */
  variant?: ButtonVariant;
}

// ----------------------------------------------------------------------

export type PlayToggleIconButtonProps = Omit<
  IconButtonProps,
  'aria-disabled' | 'icon' | 'label' | 'onClick' | 'variant'
> &
  PlayToggleSharedProps;

/**
 * Renders an icon-only button that toggles playback between play and pause.
 */
export function PlayToggleIconButton({
  disabled,
  iconClassName,
  label,
  pulseWhenPaused = false,
  variant = 'primary',
  ...buttonProps
}: PlayToggleIconButtonProps) {
  const { defaultLabel, ...actionProps } = usePlayToggleAction({
    disabled,
    iconClassName,
    pulseWhenPaused,
  });

  return (
    <IconButton
      aria-disabled={actionProps.disabled}
      label={label ?? defaultLabel}
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

export type PlayToggleIconTooltipButtonProps = Omit<
  IconTooltipButtonProps,
  'aria-disabled' | 'icon' | 'label' | 'onClick'
> &
  PlayToggleSharedProps;

/**
 * Renders an icon-only button with a tooltip that toggles playback between play
 * and pause.
 */
export function PlayToggleIconTooltipButton({
  disabled,
  iconClassName,
  label,
  pulseWhenPaused = false,
  tooltipContentProps,
  variant = 'primary',
  ...buttonProps
}: PlayToggleIconTooltipButtonProps) {
  const { defaultLabel, ...actionProps } = usePlayToggleAction({
    disabled,
    iconClassName,
    pulseWhenPaused,
  });

  return (
    <IconTooltipButton
      aria-disabled={actionProps.disabled}
      label={label ?? defaultLabel}
      tooltipContentProps={{ side: 'top', ...tooltipContentProps }}
      variant={variant}
      {...actionProps}
      {...buttonProps}
    />
  );
}

// ----------------------------------------------------------------------

/**
 * Resolves shared playback state, icon styling, and toggle handler for global
 * play/pause buttons.
 */
function usePlayToggleAction({
  disabled,
  iconClassName,
  pulseWhenPaused,
}: {
  disabled?: boolean;
  iconClassName?: string;
  pulseWhenPaused: boolean;
}) {
  const { disabled: controlsDisabled, isReady } = usePlayerControlsReady();
  const { playing, toggle } = usePlayerMain();

  const isDisabled = Boolean(disabled) || controlsDisabled;

  return {
    defaultLabel: playing
      ? PLAYER_ACTION_PRESENTATION.pause.label
      : PLAYER_ACTION_PRESENTATION.play.label,
    disabled: isDisabled,
    icon: playing ? PLAYER_ACTION_PRESENTATION.pause.icon : PLAYER_ACTION_PRESENTATION.play.icon,
    iconClassName: cn(
      pulseWhenPaused && !playing && 'header-play-toggle__icon--paused',
      iconClassName
    ),
    onClick: () => {
      if (!isReady || isDisabled) return;
      trackEvent('now_playing_control_click', { control: playing ? 'pause' : 'play' });
      toggle();
    },
  };
}
