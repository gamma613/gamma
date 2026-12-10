'use client';

import { useCallback, useEffect, useRef } from 'react';

const FLUSH_INTERVAL_MS = 60_000;
const MIN_FLUSH_SECONDS = 5;
const MAX_TICK_SECONDS = 90;

/**
 * Tracks active playback time per track slug in refs (zero re-renders) and
 * flushes batched seconds to `/api/music/listen` periodically and on page hide.
 */
export function useListenTimeTracker(slug: string | null, isPlaying: boolean): void {
  const activeSlugRef = useRef<string | null>(slug);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const lastTickMsRef = useRef<number | null>(null);
  const pendingSecondsRef = useRef<Map<string, number>>(new Map());

  const captureElapsed = useCallback(() => {
    const activeSlug = activeSlugRef.current;
    const lastTick = lastTickMsRef.current;
    if (!activeSlug || !isPlayingRef.current || lastTick === null) return;

    const now = Date.now();
    const elapsedSeconds = Math.floor((now - lastTick) / 1000);
    if (elapsedSeconds <= 0) return;

    // Advance lastTick by whole seconds consumed so sub-second remainder is preserved.
    lastTickMsRef.current = lastTick + elapsedSeconds * 1000;
    const clamped = Math.min(elapsedSeconds, MAX_TICK_SECONDS);
    const prev = pendingSecondsRef.current.get(activeSlug) ?? 0;
    pendingSecondsRef.current.set(activeSlug, prev + clamped);
  }, []);

  const flush = useCallback(
    (force = false) => {
      captureElapsed();

      const entries = Array.from(pendingSecondsRef.current.entries()).filter(
        ([, seconds]) => seconds > 0
      );
      if (entries.length === 0) return;

      const totalSeconds = entries.reduce((sum, [, s]) => sum + s, 0);
      if (!force && totalSeconds < MIN_FLUSH_SECONDS) return;

      pendingSecondsRef.current.clear();

      const payload = JSON.stringify({
        items: entries.map(([trackSlug, seconds]) => ({ slug: trackSlug, seconds })),
      });

      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon('/api/music/listen', blob)) {
          return;
        }
      }

      void fetch('/api/music/listen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Best-effort telemetry; ignore network errors.
      });
    },
    [captureElapsed]
  );

  useEffect(() => {
    captureElapsed();

    const prevSlug = activeSlugRef.current;
    activeSlugRef.current = slug;
    isPlayingRef.current = isPlaying;
    lastTickMsRef.current = slug && isPlaying ? Date.now() : null;

    if ((prevSlug && prevSlug !== slug) || !isPlaying) {
      flush(false);
    }
  }, [slug, isPlaying, captureElapsed, flush]);

  useEffect(() => {
    if (!isPlaying || !slug) return;
    const id = window.setInterval(() => flush(false), FLUSH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [slug, isPlaying, flush]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flush(true);
      }
    };
    const handlePageHide = () => flush(true);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      flush(true);
    };
  }, [flush]);
}
