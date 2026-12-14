'use client';

import { useContext, type PropsWithChildren } from 'react';
import type { HeadingLevel } from '../Heading';
import { ContentLevelContext } from './ContentLevelContext';

/** Props for a provider that sets or increments the heading level scope. */
export interface ContentLevelProviderProps extends PropsWithChildren {
  /** Sets this subtree's level; without it, nested providers increment by one. */
  level?: HeadingLevel;
}

/** Sets a heading level scope, defaulting to 1 at the root and incrementing when nested. */
export function ContentLevelProvider({ children, level }: ContentLevelProviderProps) {
  const parentLevel = useContext(ContentLevelContext);
  const contentLevel = level ?? (Math.min((parentLevel ?? 0) + 1, 6) as HeadingLevel);

  return (
    <ContentLevelContext.Provider value={contentLevel}>{children}</ContentLevelContext.Provider>
  );
}
