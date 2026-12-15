'use client';

import { useCallback, useEffect, useState } from 'react';

// ----------------------------------------------------------------------

/** A single navigable section target tracked by `useSectionScrollSpy`. */
export interface SectionNavItem<T extends string = string> {
  /** Unique section identifier (appended to `idPrefix` when querying the DOM). */
  id: T;
  /** Visible button label rendered in the navigation bar. */
  label: string;
}

/** Configuration options for `useSectionScrollSpy`. */
export interface UseSectionScrollSpyOptions<T extends string> {
  /**
   * Viewport top offset (in pixels) at which a section becomes active.
   * @default 150
   */
  activationOffset?: number;
  /** Optional prefix prepended to each section `id` (e.g., `'playlist'` -> `'playlist-queue'`). */
  idPrefix?: string;
  /** Ordered list of sections present on the page. */
  sections: readonly SectionNavItem<T>[];
}

/** Return value of `useSectionScrollSpy`. */
export interface UseSectionScrollSpyResult<T extends string> {
  /** Currently active section identifier, or `undefined` when `sections` is empty. */
  activeId: T | undefined;
  /** Smooth-scrolls the target section element into view. */
  scrollToSection: (id: T) => void;
}

function getTargetElementId(id: string, idPrefix?: string): string {
  return idPrefix ? `${idPrefix}-${id}` : id;
}

/**
 * Tracks scroll position against a list of DOM section targets and provides
 * smooth-scroll navigation to each section.
 */
export function useSectionScrollSpy<T extends string>({
  activationOffset = 150,
  idPrefix,
  sections,
}: UseSectionScrollSpyOptions<T>): UseSectionScrollSpyResult<T> {
  const firstId = sections[0]?.id;
  const [activeId, setActiveId] = useState<T | undefined>(firstId);

  useEffect(() => {
    if (sections.length === 0) {
      setActiveId(undefined);
      return;
    }

    const updateActiveSection = () => {
      const atPageEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      if (atPageEnd) {
        setActiveId(sections[sections.length - 1]!.id);
        return;
      }

      let current = sections[0]!.id;
      for (const section of sections) {
        const element = document.getElementById(getTargetElementId(section.id, idPrefix));
        if (element && element.getBoundingClientRect().top <= activationOffset) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [activationOffset, idPrefix, sections]);

  const scrollToSection = useCallback(
    (id: T) => {
      document
        .getElementById(getTargetElementId(id, idPrefix))
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [idPrefix]
  );

  return { activeId, scrollToSection };
}
