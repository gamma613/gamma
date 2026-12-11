'use client';

import { ContentLevelHeading, LoadingBar, type PopoverMenuItem } from '@/components';
import { getMusicBySlug } from '@/lib/music/allMusicIndex';
import type { PlayerTrackId } from '../../../context/types';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { MusicRow } from './MusicRow';
import { PaginationControls, usePagination } from './Pagination';

// ----------------------------------------------------------------------

/** A playlist track and optional caller-defined metadata. */
export type PlaylistSectionItem<TMeta = undefined> = {
  /** Metadata retained and returned to row render callbacks. */
  meta?: TMeta;
  /** Stable ID used to find and control the player track. */
  trackId: PlayerTrackId;
};

/** Per-row context passed to playlist section render callbacks. */
export type PlaylistSectionRenderContext<TMeta = undefined> = {
  /** Zero-based position in the complete item list. */
  absoluteIndex: number;
  /** Whether this row represents the currently playing track. */
  isCurrent: boolean;
  /** Caller-defined metadata from the source playlist item. */
  meta: TMeta | undefined;
};

/** Props for a playlist section and its per-row customization. */
export type PlaylistSectionProps<TMeta = undefined> = {
  /** Custom content shown when the item list is empty. */
  empty?: React.ReactNode;
  /** Optional controls aligned with the section title. */
  headerRight?: React.ReactNode;
  /** Hides the inline favourite button for rendered rows. */
  hideInlineFavourite?: boolean;
  /** Storage key used to persist this section's pagination state. */
  itemKey: string;
  /** Tracks to display in the section. */
  items: PlaylistSectionItem<TMeta>[];
  /** Maximum number of tracks displayed per page. */
  itemsPerPage?: number;
  /** Classes applied to the rendered track list. */
  listClassName?: string;
  /** Renders row actions for a track. */
  renderActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Adds content after a track row. */
  renderAfterItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Adds content before row actions. */
  renderBeforeActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Adds content before a track row. */
  renderBeforeItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Wraps a rendered row, for example with drag-and-drop behavior. */
  renderItemContainer?: (
    children: React.ReactNode,
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Renders content on the left side of a track row. */
  renderLeft?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  /** Provides the menu items for each track row. */
  renderMenuItems?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => PopoverMenuItem[];
  /** Heading text displayed for the section. */
  title: string;
};

/** Displays a playlist section with a shared loading and ready-state shell. */
export function PlaylistSection<TMeta = undefined>({
  empty,
  headerRight,
  hideInlineFavourite = false,
  itemKey,
  items,
  itemsPerPage = 10,
  listClassName = 'space-y-2',
  renderActions,
  renderAfterItem,
  renderBeforeActions,
  renderBeforeItem,
  renderItemContainer,
  renderLeft,
  renderMenuItems,
  title,
}: PlaylistSectionProps<TMeta>) {
  const { ready, track } = usePlayerMain();
  const currentSlug = track?.slug ?? null;
  const { endIndexExclusive, page, pageCount, setPage, startIndex } = usePagination({
    itemCount: items.length,
    itemsPerPage,
    itemKey,
  });
  const pageItems = items.slice(startIndex, endIndexExclusive);
  const pagination = (
    <PaginationControls page={page} pageCount={pageCount} onPageChange={setPage} />
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <ContentLevelHeading>{title}</ContentLevelHeading>
        {ready && (
          <div className="flex items-center gap-2">
            {headerRight}
            {pagination}
          </div>
        )}
      </div>

      {!ready && <LoadingBar />}
      {ready && items.length === 0 && (empty ?? <p>Nothing here yet.</p>)}
      {ready && items.length > 0 && (
        <>
          <PlaylistSectionItems
            currentSlug={currentSlug}
            hideInlineFavourite={hideInlineFavourite}
            items={pageItems}
            listClassName={listClassName}
            renderActions={renderActions}
            renderAfterItem={renderAfterItem}
            renderBeforeActions={renderBeforeActions}
            renderBeforeItem={renderBeforeItem}
            renderItemContainer={renderItemContainer}
            renderLeft={renderLeft}
            renderMenuItems={renderMenuItems}
            startIndex={startIndex}
          />
          <div className="flex justify-end">{pagination}</div>
        </>
      )}
    </section>
  );
}

/** Renders the paginated rows for a ready playlist section. */
function PlaylistSectionItems<TMeta = undefined>({
  currentSlug,
  hideInlineFavourite,
  items,
  listClassName,
  renderActions,
  renderAfterItem,
  renderBeforeActions,
  renderBeforeItem,
  renderItemContainer,
  renderLeft,
  renderMenuItems,
  startIndex,
}: Pick<
  PlaylistSectionProps<TMeta>,
  | 'renderActions'
  | 'renderAfterItem'
  | 'renderBeforeActions'
  | 'renderBeforeActions'
  | 'renderBeforeItem'
  | 'renderItemContainer'
  | 'renderLeft'
  | 'renderMenuItems'
> & {
  currentSlug: string | null;
  hideInlineFavourite: boolean;
  items: PlaylistSectionItem<TMeta>[];
  listClassName: string;
  startIndex: number;
}) {
  return (
    <ul className={listClassName}>
      {items.map(({ trackId, meta }, indexOnPage) => {
        const absoluteIndex = startIndex + indexOnPage;
        const isCurrent = Boolean(currentSlug && trackId === currentSlug);

        const item = getMusicBySlug(trackId);
        const playlistItem = item
          ? {
              slug: item.slug,
              title: item.title,
              artist: item.artist,
              type: item.type,
              mixType: item.type === 'mix' ? item.mixType : null,
              date: item.date,
              bpm: item.bpm,
              genres: item.genres,
            }
          : null;

        const ctx: PlaylistSectionRenderContext<TMeta> = {
          absoluteIndex,
          isCurrent,
          meta,
        };

        const row = (
          <>
            {renderBeforeItem?.(trackId, ctx)}
            <MusicRow
              actions={renderActions?.(trackId, ctx)}
              beforeActions={renderBeforeActions?.(trackId, ctx)}
              hideInlineFavourite={hideInlineFavourite}
              item={playlistItem}
              left={renderLeft?.(trackId, ctx)}
              menuItems={renderMenuItems?.(trackId, ctx)}
              trackId={trackId}
            />
            {renderAfterItem?.(trackId, ctx)}
          </>
        );

        return renderItemContainer ? (
          renderItemContainer(row, trackId, ctx)
        ) : (
          <li key={`${trackId}-${absoluteIndex}`}>{row}</li>
        );
      })}
    </ul>
  );
}
