'use client';

import { useContext } from 'react';
import type { HeadingLevel } from '../Heading';
import { ContentLevelContext } from './ContentLevelContext';

/** Returns the nearest scoped heading level, or the root level 1. */
export function useContentLevel(): HeadingLevel {
  return useContext(ContentLevelContext) ?? 1;
}
