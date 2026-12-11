'use client';

import { Button } from '@/components';
import { hasMusicItemDetails, MusicItemDetails } from '@/components/music/MusicItemDetails';
import type { MusicItem } from '@/lib/music/getMusicItem';
import { cn } from '@/lib/utils';
import { CommentsSection } from '@/modules/comments';
import { faComments, faFileLines, faListOl, faTags } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

type SectionId = 'details' | 'description' | 'tracklist' | 'comments';

type Props = {
  className?: string;
  item: MusicItem;
};

export function MusicItemSections({ className, item }: Props) {
  const [activeSection, setActiveSection] = useState<SectionId>('details');
  const hasDetails = hasMusicItemDetails(item);
  const description = item.content || item.description;
  const { tracklist } = item;
  const hasDescription = Boolean(description?.trim());
  const hasTracklist = Boolean(tracklist?.length);

  const sections = useMemo(() => {
    const result: { id: SectionId; label: string }[] = [];
    if (hasDetails) result.push({ id: 'details', label: 'Details' });
    if (hasDescription) result.push({ id: 'description', label: 'Description' });
    if (hasTracklist) result.push({ id: 'tracklist', label: 'Track list' });
    result.push({ id: 'comments', label: 'Comments' });
    return result;
  }, [hasDescription, hasDetails, hasTracklist]);

  useEffect(() => {
    const updateActiveSection = () => {
      const atPageEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atPageEnd) {
        setActiveSection(sections[sections.length - 1]!.id);
        return;
      }

      let active = sections[0]!.id;
      for (const section of sections) {
        const element = document.getElementById(`music-item-${section.id}`);
        if (element && element.getBoundingClientRect().top <= 150) active = section.id;
      }
      setActiveSection(active);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [sections]);

  const scrollToSection = (id: SectionId) => {
    document
      .getElementById(`music-item-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={cn('space-y-6', className)}>
      {sections.length > 1 ? (
        <nav
          aria-label="Media item sections"
          className="sticky top-0 z-20 -mx-2 flex gap-1 overflow-x-auto bg-background/90 px-2 py-2 backdrop-blur sm:-mx-3 sm:px-3"
        >
          {sections.map(({ id, label }) => (
            <Button
              key={id}
              type="button"
              variant={activeSection === id ? 'secondary' : 'ghost'}
              size="sm"
              aria-current={activeSection === id ? 'location' : undefined}
              onClick={() => scrollToSection(id)}
              className="shrink-0"
            >
              {label}
            </Button>
          ))}
        </nav>
      ) : null}

      <div className="space-y-12">
        {hasDetails ? (
          <section id="music-item-details" className="scroll-mt-20 space-y-3">
            <SectionHeading icon={faTags}>Details</SectionHeading>
            <MusicItemDetails item={item} />
          </section>
        ) : null}
        {hasDescription ? (
          <section id="music-item-description" className="scroll-mt-20 space-y-3">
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
        ) : null}
        {hasTracklist ? (
          <section id="music-item-tracklist" className="scroll-mt-20 space-y-3">
            <SectionHeading icon={faListOl}>Track list</SectionHeading>
            <ol className="list-decimal space-y-1 pl-6">
              {tracklist!.map((track, index) => (
                <li key={`${index}-${track}`}>{track}</li>
              ))}
            </ol>
          </section>
        ) : null}
        <section id="music-item-comments" className="scroll-mt-20 space-y-3">
          <SectionHeading icon={faComments}>Comments</SectionHeading>
          <CommentsSection slug={item.slug} title={item.title} />
        </section>
      </div>
    </div>
  );
}

function SectionHeading({ icon, children }: { icon: typeof faTags; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-semibold">
      <FontAwesomeIcon
        aria-hidden="true"
        icon={icon}
        className={cn('size-4 text-muted-foreground')}
      />
      {children}
    </h2>
  );
}
