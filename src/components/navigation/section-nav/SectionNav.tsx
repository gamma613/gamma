'use client';

import { Button } from '@/components/buttons/Button';
import { VIEWPORT_PADDING_CN } from '@/components/layout';
import { cn } from '@/lib/utils';
import type { SectionNavItem } from './useSectionScrollSpy';

// ----------------------------------------------------------------------

/** Props for the sticky horizontal section jump-link bar. */
export interface SectionNavProps<T extends string = string> {
  /** Currently active section identifier. */
  activeId: T | undefined;
  /** Accessible landmark label for the `<nav>` element. */
  ariaLabel: string;
  /** Optional extra classes merged onto the `<nav>` container. */
  className?: string;
  /** Callback invoked with the target section `id` when a button is clicked. */
  onSelect: (id: T) => void;
  /** Ordered list of sections to render as navigation buttons. */
  sections: readonly SectionNavItem<T>[];
  /**
   * Controls nav visibility, typically driven by
   * `useSectionScrollSpy().isNavVisible`.
   * @default true
   */
  visible?: boolean;
}

/**
 * Renders a sticky, horizontally scrollable bar of section jump buttons using
 * theme-aware semantic surface and button variants.
 */
export function SectionNav<T extends string = string>({
  activeId,
  ariaLabel,
  className,
  onSelect,
  sections,
  visible = true,
}: SectionNavProps<T>) {
  if (!visible || sections.length === 0) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        'sticky top-0 z-20 flex gap-1 overflow-x-auto',
        'bg-background/90 backdrop-blur',
        VIEWPORT_PADDING_CN.x,
        VIEWPORT_PADDING_CN.xNegate,
        className
      )}
    >
      {sections.map(({ id, label }) => {
        const isActive = activeId === id;

        return (
          <Button
            key={id}
            aria-current={isActive ? 'location' : undefined}
            className="shrink-0"
            onClick={() => onSelect(id)}
            size="sm"
            type="button"
            variant={isActive ? 'secondary' : 'ghost'}
          >
            {label}
          </Button>
        );
      })}
    </nav>
  );
}
