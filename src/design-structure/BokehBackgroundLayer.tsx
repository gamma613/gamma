'use client';

import { BokehBackground, useVisualizerSettings } from '@/components';

export function BokehBackgroundLayer() {
  const { backgroundEnabled } = useVisualizerSettings();
  return backgroundEnabled ? <BokehBackground className="z-0" /> : null;
}
