'use client';

import { shouldStartNavigationProgress } from '@/lib/navigation';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { useOptionalNavigationProgress } from '../progress/NavigationProgressProvider';

// ----------------------------------------------------------------------

type NextRouter = ReturnType<typeof useRouter>;

/**
 * Router adapter wrapping Next.js `useRouter` so programmatic navigations
 * (`push`, `replace`, `back`, `forward`) also trigger the navigation progress
 * bar.
 */
export function useAppRouter(): NextRouter {
  const router = useRouter();
  const navigation = useOptionalNavigationProgress();

  const startIfNavigatingTo = useCallback(
    (href: string) => {
      if (!navigation || typeof window === 'undefined') return;
      if (shouldStartNavigationProgress(href, window.location.href)) {
        navigation.startProgress();
      }
    },
    [navigation]
  );

  const push = useCallback<NextRouter['push']>(
    (href, options) => {
      startIfNavigatingTo(href);
      router.push(href, options);
    },
    [router, startIfNavigatingTo]
  );

  const replace = useCallback<NextRouter['replace']>(
    (href, options) => {
      startIfNavigatingTo(href);
      router.replace(href, options);
    },
    [router, startIfNavigatingTo]
  );

  const back = useCallback<NextRouter['back']>(() => {
    navigation?.startProgress();
    router.back();
  }, [navigation, router]);

  const forward = useCallback<NextRouter['forward']>(() => {
    navigation?.startProgress();
    router.forward();
  }, [navigation, router]);

  return useMemo(
    () => ({
      ...router,
      back,
      forward,
      push,
      replace,
    }),
    [back, forward, push, replace, router]
  );
}
