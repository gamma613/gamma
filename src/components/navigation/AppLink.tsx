'use client';

import { shouldStartNavigationProgress } from '@/lib/navigation';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useOptionalNavigationProgress } from './progress/NavigationProgressProvider';

// ----------------------------------------------------------------------

export type AppLinkProps = ComponentProps<typeof Link>;

/**
 * Link adapter that triggers the navigation progress bar on real client-side
 * SPA navigations while ignoring modified clicks, middle-clicks, external URLs,
 * and same-route links.
 */
export function AppLink({ href, onNavigate, ...props }: AppLinkProps) {
  const navigation = useOptionalNavigationProgress();

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        let prevented = false;
        onNavigate?.({
          preventDefault: () => {
            prevented = true;
            event.preventDefault();
          },
        });
        if (prevented || !navigation || typeof window === 'undefined') return;
        if (shouldStartNavigationProgress(href, window.location.href)) {
          navigation.startProgress();
        }
      }}
      {...props}
    />
  );
}
