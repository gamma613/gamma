'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

// ----------------------------------------------------------------------

type NavigationProgressContextValue = {
  isNavigating: boolean;
  progress: number;
  visible: boolean;
  startProgress: () => void;
  completeProgress: () => void;
};

const NavigationProgressContext = createContext<NavigationProgressContextValue | null>(null);

const INITIAL_PROGRESS = 18;
const MAX_TRICKLE_PROGRESS = 92;
const TRICKLE_INTERVAL_MS = 180;
const COMPLETE_HOLD_MS = 220;
const FADE_DURATION_MS = 200;
const SAFETY_TIMEOUT_MS = 12000;

function formatRouteKey(pathname: string, search: string): string {
  return search ? `${pathname}?${search}` : pathname;
}

function RouteChangeObserver({
  onRouteChange,
  onPopStateNavigate,
}: {
  onRouteChange: () => void;
  onPopStateNavigate: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = formatRouteKey(pathname, searchParams.toString());
  const lastRouteKeyRef = useRef(routeKey);

  useEffect(() => {
    if (lastRouteKeyRef.current === routeKey) return;
    lastRouteKeyRef.current = routeKey;
    onRouteChange();
  }, [onRouteChange, routeKey]);

  useEffect(() => {
    const onPopState = () => {
      const search = window.location.search.replace(/^\?/, '');
      const nextKey = formatRouteKey(window.location.pathname, search);
      if (nextKey !== lastRouteKeyRef.current) {
        onPopStateNavigate();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [onPopStateNavigate]);

  return null;
}

export function NavigationProgressProvider({ children }: { children: React.ReactNode }) {
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  const activeRef = useRef(false);
  const trickleTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const completeProgress = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();

    setIsNavigating(false);
    setProgress(100);

    completeTimerRef.current = window.setTimeout(() => {
      completeTimerRef.current = null;
      setVisible(false);

      hideTimerRef.current = window.setTimeout(() => {
        hideTimerRef.current = null;
        if (!activeRef.current) {
          setProgress(0);
        }
      }, FADE_DURATION_MS);
    }, COMPLETE_HOLD_MS);
  }, [clearTimers]);

  const startProgress = useCallback(() => {
    clearTimers();
    activeRef.current = true;
    setIsNavigating(true);
    setVisible(true);
    setProgress((current) =>
      current > INITIAL_PROGRESS && current < 90 ? current : INITIAL_PROGRESS
    );

    trickleTimerRef.current = window.setInterval(() => {
      setProgress((current) => {
        if (current >= MAX_TRICKLE_PROGRESS) return current;
        const step = Math.max(1.5, (MAX_TRICKLE_PROGRESS - current) * 0.18);
        return Math.min(MAX_TRICKLE_PROGRESS, current + step);
      });
    }, TRICKLE_INTERVAL_MS);

    safetyTimerRef.current = window.setTimeout(() => {
      completeProgress();
    }, SAFETY_TIMEOUT_MS);
  }, [clearTimers, completeProgress]);

  useEffect(() => clearTimers, [clearTimers]);

  const value = useMemo<NavigationProgressContextValue>(
    () => ({
      completeProgress,
      isNavigating,
      progress,
      startProgress,
      visible,
    }),
    [completeProgress, isNavigating, progress, startProgress, visible]
  );

  return (
    <NavigationProgressContext.Provider value={value}>
      <Suspense fallback={null}>
        <RouteChangeObserver onRouteChange={completeProgress} onPopStateNavigate={startProgress} />
      </Suspense>
      {children}
    </NavigationProgressContext.Provider>
  );
}

export function useOptionalNavigationProgress(): NavigationProgressContextValue | null {
  return useContext(NavigationProgressContext);
}

export function useNavigationProgress(): NavigationProgressContextValue {
  const ctx = useContext(NavigationProgressContext);
  if (!ctx) {
    throw new Error('useNavigationProgress must be used within <NavigationProgressProvider>');
  }
  return ctx;
}
