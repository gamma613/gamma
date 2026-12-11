'use client';

import { ContentLevelHeading, type PopoverMenuItem } from '@/components';
import { getMusicBySlug } from '@/lib/music/allMusicIndex';
import type { PlayerTrackId } from '../../../context/types';
import { usePlayerMain } from '../../../context/usePlayerMain';
import { MusicRow } from './MusicRow';
import { PaginationControls, usePagination } from './Pagination';

// ----------------------------------------------------------------------

export type PlaylistSectionItem<TMeta = undefined> = {
  meta?: TMeta;
  trackId: PlayerTrackId;
};

export type PlaylistSectionRenderContext<TMeta = undefined> = {
  absoluteIndex: number;
  isCurrent: boolean;
  meta: TMeta | undefined;
};

export function PlaylistSection<TMeta = undefined>({
  empty,
  headerRight,
  hideInlineFavourite = false,
  hideWhenEmpty,
  itemKey,
  items,
  itemsPerPage = 10,
  listClassName = 'space-y-2',
  renderActions,
  renderMenuItems,
  renderBeforeActions,
  renderAfterItem,
  renderBeforeItem,
  renderItemContainer,
  renderLeft,
  title,
}: {
  empty?: React.ReactNode;
  headerRight?: React.ReactNode;
  hideInlineFavourite?: boolean;
  hideWhenEmpty?: boolean;
  itemKey: string;
  items: PlaylistSectionItem<TMeta>[];
  itemsPerPage?: number;
  listClassName?: string;
  renderActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderMenuItems?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => PopoverMenuItem[];
  renderBeforeActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderAfterItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderBeforeItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderItemContainer?: (
    children: React.ReactNode,
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderLeft?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  title: string;
}) {
  const { ready } = usePlayerMain();
  if (!ready) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <ContentLevelHeading>{title}</ContentLevelHeading>
        </div>
        <p className="text-sm text-muted-foreground">Loading…</p>
      </section>
    );
  }

  return (
    <PlaylistSectionReady
      empty={empty}
      headerRight={headerRight}
      hideInlineFavourite={hideInlineFavourite}
      hideWhenEmpty={hideWhenEmpty}
      itemKey={itemKey}
      items={items}
      itemsPerPage={itemsPerPage}
      listClassName={listClassName}
      renderActions={renderActions}
      renderMenuItems={renderMenuItems}
      renderBeforeActions={renderBeforeActions}
      renderAfterItem={renderAfterItem}
      renderBeforeItem={renderBeforeItem}
      renderItemContainer={renderItemContainer}
      renderLeft={renderLeft}
      title={title}
    />
  );
}

function PlaylistSectionReady<TMeta = undefined>({
  empty,
  headerRight,
  hideInlineFavourite,
  hideWhenEmpty,
  itemKey,
  items,
  itemsPerPage,
  listClassName,
  renderActions,
  renderMenuItems,
  renderBeforeActions,
  renderAfterItem,
  renderBeforeItem,
  renderItemContainer,
  renderLeft,
  title,
}: {
  empty?: React.ReactNode;
  headerRight?: React.ReactNode;
  hideInlineFavourite: boolean;
  hideWhenEmpty?: boolean;
  itemKey: string;
  items: PlaylistSectionItem<TMeta>[];
  itemsPerPage: number;
  listClassName: string;
  renderActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderMenuItems?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => PopoverMenuItem[];
  renderBeforeActions?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderAfterItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderBeforeItem?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderItemContainer?: (
    children: React.ReactNode,
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  renderLeft?: (
    trackId: PlayerTrackId,
    ctx: PlaylistSectionRenderContext<TMeta>
  ) => React.ReactNode;
  title: string;
}) {
  const { track } = usePlayerMain();
  const currentSlug = track?.slug ?? null;

  const { page, pageCount, setPage, startIndex, endIndexExclusive } = usePagination({
    itemCount: items.length,
    itemsPerPage,
    itemKey,
  });

  if (hideWhenEmpty && items.length === 0) return null;

  const pageItems = items.slice(startIndex, endIndexExclusive);

  const onPageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  const pagination = (
    <PaginationControls page={page} pageCount={pageCount} onPageChange={onPageChange} />
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <ContentLevelHeading>{title}</ContentLevelHeading>
        <div className="flex items-center gap-2">
          {headerRight}
          {pagination}
        </div>
      </div>

      {items.length === 0 ? (
        (empty ?? <p className="text-sm text-muted-foreground">Nothing here yet.</p>)
      ) : (
        <>
          <ul className={listClassName}>
            {pageItems.map(({ trackId, meta }, indexOnPage) => {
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

          <div className="flex justify-end">{pagination}</div>
        </>
      )}
    </section>
  );
}
