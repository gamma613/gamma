'use client';

import { SectionNav, SectionNavItem, useSectionScrollSpy } from '@/components';
import { cn } from '@/lib/utils';
import { History } from './components/History';
import { NowPlaying } from './components/NowPlaying';
import { OnDeck } from './components/OnDeck';
import { UserQueue } from './components/UserQueue';

// ----------------------------------------------------------------------

const sections: readonly SectionNavItem[] = [
  { id: 'now-playing', label: 'Now playing' },
  { id: 'queue', label: 'Queue' },
  { id: 'on-deck', label: 'Autoplay' },
  { id: 'history', label: 'History' },
];

export function Playlist({ className }: { className?: string }) {
  const { activeId, isNavVisible, scrollToSection } = useSectionScrollSpy({
    idPrefix: 'playlist',
    sections,
  });

  // Output
  return (
    <div className={cn('space-y-6', className)}>
      <SectionNav
        activeId={activeId}
        ariaLabel="Playlist sections"
        onSelect={scrollToSection}
        sections={sections}
        visible={isNavVisible}
      />

      <div className="space-y-12">
        <div id="playlist-now-playing" className="scroll-mt-20">
          <NowPlaying />
        </div>
        <div id="playlist-queue" className="scroll-mt-20">
          <UserQueue />
        </div>
        <div id="playlist-on-deck" className="scroll-mt-20">
          <OnDeck />
        </div>
        <div id="playlist-history" className="scroll-mt-20">
          <History />
        </div>
      </div>
    </div>
  );
}
