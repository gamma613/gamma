'use client';

import { Button, type ButtonProps } from '@/components/buttons/Button';
import { TooltipButton, type TooltipButtonProps } from '@/components/buttons/TooltipButton';
import { IconRenderer, type IconSize } from '@/components/Icons';
import { cn } from '@/lib/utils';
import { PLAYER_ACTION_PRESENTATION } from '../actionPresentation';
import { usePlayerControlsReady } from '../context/usePlayerControlsReady';
import { usePlayerMain } from '../context/usePlayerMain';
import { usePlayerProgress } from '../context/usePlayerProgress';

// ----------------------------------------------------------------------

export type PlayProgressShape = 'circle' | 'rectangle' | 'none';

interface PlayProgressSharedProps {
  /** Optional classes applied to the play/pause icon. */
  iconClassName?: string;
  /** Optional icon size preset. */
  iconSize?: IconSize;
  /**
   * Accessible name (`aria-label`) override.
   * @default 'Play' | 'Pause'
   */
  label?: string;
  /**
   * Shape of the elapsed-time progress ring around the button.
   * @default 'circle'
   */
  progressShape?: PlayProgressShape;
  /** When `true`, resumes playback from the track's saved history position instead of restarting. */
  resumeFromHistory?: boolean;
  /** Track slug to play, pause, or resume. */
  slug: string;
}

// ----------------------------------------------------------------------

export type PlayProgressIconButtonProps = Omit<
  ButtonProps,
  'aria-disabled' | 'aria-label' | 'children' | 'onClick'
> &
  PlayProgressSharedProps;

/**
 * Renders an icon-only button that plays, resumes, or toggles pause for `slug`,
 * optionally surrounded by an elapsed-time progress ring.
 */
export function PlayProgressIconButton({
  className,
  disabled,
  iconClassName,
  iconSize,
  label,
  progressShape = 'circle',
  resumeFromHistory = false,
  slug,
  ...buttonProps
}: PlayProgressIconButtonProps) {
  const { defaultLabel, gateClassName, icon, progress, ...actionProps } = usePlayProgressAction({
    disabled,
    resumeFromHistory,
    slug,
  });

  const hasProgress = progressShape !== 'none';

  return (
    <Button
      aria-disabled={actionProps.disabled}
      aria-label={label ?? defaultLabel}
      className={cn(
        gateClassName,
        hasProgress && 'relative p-0',
        progressShape === 'circle' && 'rounded-full',
        className
      )}
      {...actionProps}
      {...buttonProps}
    >
      {hasProgress && <PlayProgressRing progress={progress} shape={progressShape} />}
      <IconRenderer
        className={cn(hasProgress && 'relative z-10', iconClassName)}
        icon={icon}
        size={iconSize}
      />
    </Button>
  );
}

// ----------------------------------------------------------------------

export type PlayProgressIconTooltipButtonProps = Omit<
  TooltipButtonProps,
  'aria-disabled' | 'children' | 'label' | 'onClick'
> &
  PlayProgressSharedProps;

/**
 * Renders an icon-only button with a tooltip that plays, resumes, or toggles pause
 * for `slug`, optionally surrounded by an elapsed-time progress ring.
 */
export function PlayProgressIconTooltipButton({
  className,
  disabled,
  iconClassName,
  iconSize,
  label,
  progressShape = 'circle',
  resumeFromHistory = false,
  slug,
  tooltipContentProps,
  ...buttonProps
}: PlayProgressIconTooltipButtonProps) {
  const { defaultLabel, gateClassName, icon, progress, ...actionProps } = usePlayProgressAction({
    disabled,
    resumeFromHistory,
    slug,
  });

  const hasProgress = progressShape !== 'none';

  return (
    <TooltipButton
      aria-disabled={actionProps.disabled}
      className={cn(
        gateClassName,
        hasProgress && 'relative p-0',
        progressShape === 'circle' && 'rounded-full',
        className
      )}
      label={label ?? defaultLabel}
      tooltipContentProps={{ side: 'top', ...tooltipContentProps }}
      {...actionProps}
      {...buttonProps}
    >
      {hasProgress && <PlayProgressRing progress={progress} shape={progressShape} />}
      <IconRenderer
        className={cn(hasProgress && 'relative z-10', iconClassName)}
        icon={icon}
        size={iconSize}
      />
    </TooltipButton>
  );
}

// ----------------------------------------------------------------------

/**
 * Resolves shared playback state, progress ratio, and click handler for track play buttons.
 */
function usePlayProgressAction({
  disabled,
  resumeFromHistory,
  slug,
}: {
  disabled?: boolean;
  resumeFromHistory: boolean;
  slug: string;
}) {
  const { disabled: controlsDisabled, gateClassName, isReady } = usePlayerControlsReady();
  const { durationSeconds, playFromHistory, playId, playing, toggle, track } = usePlayerMain();
  const { positionSeconds } = usePlayerProgress();

  const isCurrent = track?.slug === slug;
  const isCurrentAndPlaying = Boolean(isCurrent && playing);
  const isDisabled = Boolean(disabled) || controlsDisabled;

  const progress =
    isCurrent &&
    Number.isFinite(positionSeconds) &&
    Number.isFinite(durationSeconds) &&
    durationSeconds > 0
      ? Math.max(0, Math.min(1, positionSeconds / durationSeconds))
      : null;

  return {
    defaultLabel: isCurrentAndPlaying
      ? PLAYER_ACTION_PRESENTATION.pause.label
      : PLAYER_ACTION_PRESENTATION.play.label,
    disabled: isDisabled,
    gateClassName,
    icon: isCurrentAndPlaying
      ? PLAYER_ACTION_PRESENTATION.pause.icon
      : PLAYER_ACTION_PRESENTATION.play.icon,
    onClick: () => {
      if (!isReady || isDisabled) return;

      if (isCurrent) {
        toggle();
        return;
      }

      if (resumeFromHistory) playFromHistory(slug);
      else playId(slug);
    },
    progress,
  };
}

// ----------------------------------------------------------------------

/**
 * Decorative SVG progress indicator overlaid around a track play/pause button.
 */
function PlayProgressRing({
  progress,
  shape,
}: {
  progress: number | null;
  shape: Exclude<PlayProgressShape, 'none'>;
}) {
  if (progress === null) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="pointer-events-none absolute -inset-0.75 size-[calc(100%+6px)] -rotate-90"
    >
      {shape === 'rectangle' ? (
        <>
          <rect
            x="3"
            y="3"
            width="94"
            height="94"
            rx="8"
            fill="none"
            className="stroke-muted-foreground/20"
            strokeWidth="6"
          />
          <rect
            x="3"
            y="3"
            width="94"
            height="94"
            rx="8"
            fill="none"
            className="stroke-primary"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={(1 - progress) * 100}
          />
        </>
      ) : (
        <>
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            className="stroke-muted-foreground/20"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            className="stroke-primary"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={(1 - progress) * 100}
          />
        </>
      )}
    </svg>
  );
}
