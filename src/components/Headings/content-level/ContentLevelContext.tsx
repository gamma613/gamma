import { createContext } from 'react';
import type { HeadingLevel } from '../Heading';

/** Stores the current semantic heading level for a content subtree. */
export const ContentLevelContext = createContext<HeadingLevel | null>(null);
