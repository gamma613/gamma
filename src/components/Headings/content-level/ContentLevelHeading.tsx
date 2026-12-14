'use client';

import { Heading, type HeadingLevel, type HeadingProps } from '../Heading';
import { useContentLevel } from './useContentLevel';

/** Props for a heading that inherits its level from the nearest provider. */
export interface ContentLevelHeadingProps extends Omit<HeadingProps, 'level'> {
  /** Overrides the inherited level for this heading only. */
  level?: HeadingLevel;
}

/** Renders a heading at its scoped content level, with an optional local override. */
export function ContentLevelHeading({ level, ...props }: ContentLevelHeadingProps) {
  const contentLevel = useContentLevel();

  return <Heading level={level ?? contentLevel} {...props} />;
}
