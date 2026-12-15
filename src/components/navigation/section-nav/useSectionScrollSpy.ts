'use client';

import { useCallback, useEffect, useState } from 'react';

// ----------------------------------------------------------------------

/** A single navigable section target tracked by `useSectionScrollSpy`. */
export interface SectionNavItem<T extends string = string> {
  /** Unique section identifier (appended to `idPrefix` when querying DOM). */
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
  /**
   * Optional prefix prepended to each section `id`
   * (e.g., `'playlist'` -> `'playlist-queue'`).
   */
  idPrefix?: string;
  /**
   * Minimum number of sections required before showing the nav bar.
   * @default 2
   */
  minItems?: number;
  /**
   * Minimum ratio of combined section height to viewport height required to
   * show the nav (e.g., `1.1` = sections span >110% of `window.innerHeight`).
   * Set to `0` to disable viewport-height gating.
   * @default 1.1
   */
  minViewportRatio?: number;
  /** Ordered list of sections present on the page. */
  sections: readonly SectionNavItem<T>[];
}

/** Return value of `useSectionScrollSpy`. */
export interface UseSectionScrollSpyResult<T extends string> {
  /** Currently active section id, or `undefined` when `sections` is empty. */
  activeId: T | undefined;
  /** Whether the section nav should render based on count and viewport span. */
  isNavVisible: boolean;
  /** Smooth-scrolls the target section element into view. */
  scrollToSection: (id: T) => void;
}

/** Resolves the DOM element `id` for a section target. */
function getTargetElementId(id: string, idPrefix?: string): string {
  return idPrefix ? `${idPrefix}-${id}` : id;
}

/**
 * Tracks scroll position against DOM section targets, determines whether the
 * sections span enough of the viewport to warrant jump-link navigation, and
 * provides smooth-scroll navigation to each section.
 */
export function useSectionScrollSpy<T extends string>({
  activationOffset = 150,
  idPrefix,
  minItems = 2,
  minViewportRatio = 1.1,
  sections,
}: UseSectionScrollSpyOptions<T>): UseSectionScrollSpyResult<T> {
  const firstId = sections[0]?.id;
  const [activeId, setActiveId] = useState<T | undefined>(firstId);
  const [isNavVisible, setIsNavVisible] = useState(false);

  useEffect(() => {
    if (sections.length < minItems) {
      setActiveId(firstId);
      setIsNavVisible(false);
      return;
    }

    const elements = sections
      .map((section) => document.getElementById(getTargetElementId(section.id, idPrefix)))
      .filter((el): el is HTMLElement => el !== null);

    const updateVisibility = () => {
      if (elements.length < minItems) {
        setIsNavVisible(false);
        return;
      }

      if (minViewportRatio <= 0) {
        setIsNavVisible(true);
        return;
      }

      const firstRect = elements[0]!.getBoundingClientRect();
      const lastRect = elements[elements.length - 1]!.getBoundingClientRect();
      const totalSpan = lastRect.bottom - firstRect.top;

      setIsNavVisible(totalSpan > window.innerHeight * minViewportRatio);
    };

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

    const handleResize = () => {
      updateVisibility();
      updateActiveSection();
    };

    updateVisibility();
    updateActiveSection();

    // Re-check height when async content (comments, queue) resizes a section
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateVisibility) : null;
    for (const element of elements) {
      resizeObserver?.observe(element);
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', handleResize);
    };
  }, [activationOffset, firstId, idPrefix, minItems, minViewportRatio, sections]);

  const scrollToSection = useCallback(
    (id: T) => {
      document
        .getElementById(getTargetElementId(id, idPrefix))
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [idPrefix]
  );

  return { activeId, isNavVisible, scrollToSection };
}
