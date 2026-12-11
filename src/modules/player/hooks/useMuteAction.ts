'use client';

import {
  faVolumeHigh,
  faVolumeXmark,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { useEffect, useRef } from 'react';
import { usePlayerVolume } from '../context';
import { usePlayerControlsReady } from '../context/usePlayerControlsReady';

// ----------------------------------------------------------------------

/** Derived state, display metadata, and toggle handler returned by `useMuteAction`. */
export interface MuteActionState {
  /** Whether the mute button should be disabled. */
  disabled: boolean;
  /** Tailwind classes gating interaction until player controls are ready. */
  gateClassName?: string;
  /** Icon reflecting the current mute state. */
  icon: IconDefinition;
  /** Accessible label and tooltip text (`'Mute'` or `'Unmute'`). */
  label: 'Mute' | 'Unmute';
  /**
   * Toggles mute state, restoring the previous non-zero volume when unmuting
   * from 0.
   */
  onToggle: () => void;
}

/** Provides state, icon, label, and toggle behavior for mute controls. */
export function useMuteAction(): MuteActionState {
  const { disabled, gateClassName, isReady } = usePlayerControlsReady();
  const { muted, setMuted, setVolume, volume } = usePlayerVolume();

  const lastNonZeroVolumeRef = useRef(1);

  useEffect(() => {
    if (Number.isFinite(volume) && volume > 0) {
      lastNonZeroVolumeRef.current = volume;
    }
  }, [volume]);

  const effectivelyMuted = muted || volume === 0;
  const label = effectivelyMuted ? 'Unmute' : 'Mute';
  const icon = effectivelyMuted ? faVolumeXmark : faVolumeHigh;

  const onToggle = () => {
    if (!isReady) return;

    if (effectivelyMuted) {
      setMuted(false);
      if (volume === 0) {
        const nextVol = lastNonZeroVolumeRef.current > 0 ? lastNonZeroVolumeRef.current : 0.5;
        setVolume(nextVol);
      }
      return;
    }

    setMuted(true);
  };

  return {
    disabled,
    gateClassName,
    icon,
    label,
    onToggle,
  };
}
