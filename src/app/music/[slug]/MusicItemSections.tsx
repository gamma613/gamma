'use client';

import { SectionNav, SectionNavItem, useSectionScrollSpy } from '@/components';
import { hasMusicItemDetails, MusicItemDetails } from '@/components/music/MusicItemDetails';
import type { MusicItem } from '@/lib/music/getMusicItem';
import { cn } from '@/lib/utils';
import { CommentsSection } from '@/modules/comments';
import {
  faComments,
  faFileLines,
  faListOl,
  faListUl,
  faTags,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo, type ReactNode } from 'react';

// ----------------------------------------------------------------------

type SectionId = 'comments' | 'details' | 'description' | 'tracklist';

type Props = {
  className?: string;
  item: MusicItem;
};

export function MusicItemSections({ className, item }: Props) {
  const hasDetails = hasMusicItemDetails(item);
  const description = item.content || item.description;
  const { tracklist } = item;
  const hasDescription = Boolean(description?.trim());
  const hasTracklist = Boolean(tracklist?.length);

  const sections = useMemo(() => {
    const result: SectionNavItem<SectionId>[] = [];
    if (hasDetails) result.push({ id: 'details', label: 'Details' });
    if (hasDescription) result.push({ id: 'description', label: 'Description' });
    if (hasTracklist) result.push({ id: 'tracklist', label: 'Track list' });
    result.push({ id: 'comments', label: 'Comments' });
    return result;
  }, [hasDescription, hasDetails, hasTracklist]);

  const { activeId, isNavVisible, scrollToSection } = useSectionScrollSpy({
    idPrefix: 'music-item',
    sections,
  });

  const sectionClassName = 'scroll-mt-12 space-y-3';

  // Output
  return (
    <div className={cn('space-y-12', className)}>
      <SectionNav
        activeId={activeId}
        ariaLabel="Media item sections"
        onSelect={scrollToSection}
        sections={sections}
        visible={isNavVisible}
      />

      {hasDetails && (
        <section id="music-item-details" className={cn(sectionClassName)}>
          <SectionHeading icon={faListUl}>Details</SectionHeading>
          <MusicItemDetails item={item} />
        </section>
      )}

      {hasDescription && (
        <section id="music-item-description" className={cn(sectionClassName)}>
          <SectionHeading icon={faFileLines}>Description</SectionHeading>
          <div className="space-y-4">
            {description!
              .trim()
              .split(/\r?\n(?:[\t ]*\r?\n)+/)
              .map((paragraph, paragraphIndex) => {
                const lines = paragraph.split(/\r?\n/);
                return (
                  <p key={`description-paragraph-${paragraphIndex}`}>
                    {lines.map((line, lineIndex) => (
                      <span key={`description-line-${lineIndex}`}>
                        {line.trimEnd()}
                        {lineIndex < lines.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                );
              })}
          </div>
        </section>
      )}

      {hasTracklist && (
        <section id="music-item-tracklist" className={cn(sectionClassName)}>
          <SectionHeading icon={faListOl}>Track list</SectionHeading>
          <ol className="list-decimal space-y-1 pl-6">
            {tracklist!.map((track, index) => (
              <li key={`${index}-${track}`}>{track}</li>
            ))}
          </ol>
        </section>
      )}

      <section id="music-item-comments" className={cn(sectionClassName)}>
        <SectionHeading icon={faComments}>Comments</SectionHeading>
        <CommentsSection slug={item.slug} title={item.title} />
      </section>
    </div>
  );
}

// ----------------------------------------------------------------------

function SectionHeading({ icon, children }: { icon: typeof faTags; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-semibold">
      <FontAwesomeIcon aria-hidden="true" icon={icon} className="size-4 text-muted-foreground" />
      {children}
    </h2>
  );
}
