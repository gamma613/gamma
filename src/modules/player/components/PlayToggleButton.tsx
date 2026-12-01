'use client';

import { Button, ButtonProps, Tooltip, TooltipContent, TooltipTrigger } from '@/components';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { faPause, faPlay } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { usePlayerControlsReady } from '../context/usePlayerControlsReady';
import { usePlayerMain } from '../context/usePlayerMain';

// ----------------------------------------------------------------------

type PlayButtonToggleProps = Pick<ButtonProps, 'className' | 'variant'> & {
  pulseWhenPaused?: boolean;
};

export const PlayToggleButton = ({
  className,
  pulseWhenPaused = false,
  ...buttonProps
}: PlayButtonToggleProps) => {
  const { isReady, disabled } = usePlayerControlsReady();
  const { playing, toggle } = usePlayerMain();
  const label = playing ? 'Pause' : 'Play';
  const icon = playing ? faPause : faPlay;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={label}
          aria-disabled={disabled}
          type="button"
          disabled={disabled}
          onClick={() => {
            if (!isReady) return;
            trackEvent('now_playing_control_click', { control: playing ? 'pause' : 'play' });
            toggle();
          }}
          className={className}
          {...buttonProps}
        >
          <FontAwesomeIcon
            className={cn(pulseWhenPaused && !playing && 'header-play-toggle__icon--paused')}
            icon={icon}
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
};
