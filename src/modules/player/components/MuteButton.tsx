'use client';

import {
  IconButton,
  IconTooltipButton,
  type IconButtonProps,
  type IconTooltipButtonProps,
} from '@/components';
import { cn } from '@/lib/utils';
import { useMuteAction } from '../hooks';

// ----------------------------------------------------------------------

/** Props for an icon-only mute toggle button without a tooltip. */
export type MuteIconButtonProps = Omit<
  IconButtonProps,
  'aria-pressed' | 'disabled' | 'icon' | 'label' | 'onClick'
>;

/** Renders an icon-only button that toggles player audio mute state. */
export function MuteIconButton({ className, ...buttonProps }: MuteIconButtonProps) {
  const { disabled, gateClassName, icon, label, onToggle } = useMuteAction();

  return (
    <IconButton
      {...buttonProps}
      aria-pressed={label === 'Unmute'}
      className={cn(gateClassName, className)}
      disabled={disabled}
      icon={icon}
      label={label}
      onClick={onToggle}
    />
  );
}

// ----------------------------------------------------------------------

/** Props for an icon-only mute toggle button with a tooltip. */
export type MuteIconTooltipButtonProps = Omit<
  IconTooltipButtonProps,
  'aria-pressed' | 'disabled' | 'icon' | 'label' | 'onClick'
>;

/**
 * Renders an icon-only button with a tooltip that toggles player audio mute
 * state.
 */
export function MuteIconTooltipButton({ className, ...buttonProps }: MuteIconTooltipButtonProps) {
  const { disabled, gateClassName, icon, label, onToggle } = useMuteAction();

  return (
    <IconTooltipButton
      {...buttonProps}
      aria-pressed={label === 'Unmute'}
      className={cn(gateClassName, className)}
      disabled={disabled}
      icon={icon}
      label={label}
      onClick={onToggle}
    />
  );
}
