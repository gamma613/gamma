'use client';

import {
  usePageCollapse,
  useVisualizerSettings,
  VisualizerBars,
  VisualizerBarsConfig,
  VisualizerBarsProps,
} from '@/components';

// ----------------------------------------------------------------------

/**
 * VisualizerBars, but with dynamic opacity based on `collapsed `state from
 * PageCollapseProvider
 */
export function VisualizerBarsLayer({
  config,
  ...rest
}: Omit<VisualizerBarsProps, 'config'> & {
  config: Omit<VisualizerBarsConfig, 'opacity'>;
}) {
  const { collapsed } = usePageCollapse();
  const { analyserEnabled, analyserSupported } = useVisualizerSettings();
  if (!analyserSupported || !analyserEnabled) return null;
  return (
    <VisualizerBars
      config={{
        ...config,
        opacity: collapsed ? 0.9 : 0.25,
      }}
      {...rest}
    />
  );
}
