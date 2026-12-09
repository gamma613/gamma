'use client';

import { useHydrated } from '@/lib/useHydrated';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePageCollapse } from './PageCollapseProvider';

type VisualizerSettings = {
  backgroundEnabled: boolean;
  analyserEnabled: boolean;
  setBackgroundEnabled: (enabled: boolean) => void;
  setAnalyserEnabled: (enabled: boolean) => void;
};

const STORAGE_KEY = 'gamma.visualizer.settings.v1';
const VisualizerSettingsContext = createContext<VisualizerSettings | null>(null);

export function VisualizerSettingsProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const { setCollapsed } = usePageCollapse();
  const [backgroundEnabled, setBackgroundEnabledState] = useState(true);
  const [analyserEnabled, setAnalyserEnabledState] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return;
      const settings = parsed as Record<string, unknown>;
      if (typeof settings.backgroundEnabled === 'boolean') {
        setBackgroundEnabledState(settings.backgroundEnabled);
      }
      if (typeof settings.analyserEnabled === 'boolean') {
        setAnalyserEnabledState(settings.analyserEnabled);
      }
    } catch {
      // Ignore unavailable or invalid local storage.
    } finally {
      setSettingsLoaded(true);
    }
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || !settingsLoaded) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ backgroundEnabled, analyserEnabled })
      );
    } catch {
      // Ignore unavailable local storage.
    }
  }, [analyserEnabled, backgroundEnabled, hydrated, settingsLoaded]);

  useEffect(() => {
    if (hydrated && settingsLoaded && !backgroundEnabled && !analyserEnabled) setCollapsed(false);
  }, [analyserEnabled, backgroundEnabled, hydrated, setCollapsed, settingsLoaded]);

  const setBackgroundEnabled = useCallback((enabled: boolean) => {
    setBackgroundEnabledState(Boolean(enabled));
  }, []);
  const setAnalyserEnabled = useCallback((enabled: boolean) => {
    setAnalyserEnabledState(Boolean(enabled));
  }, []);
  const value = useMemo(
    () => ({ backgroundEnabled, analyserEnabled, setBackgroundEnabled, setAnalyserEnabled }),
    [analyserEnabled, backgroundEnabled, setAnalyserEnabled, setBackgroundEnabled]
  );

  return (
    <VisualizerSettingsContext.Provider value={value}>
      {children}
    </VisualizerSettingsContext.Provider>
  );
}

export function useVisualizerSettings(): VisualizerSettings {
  const context = useContext(VisualizerSettingsContext);
  if (!context) throw new Error('useVisualizerSettings must be used within its provider');
  return context;
}
