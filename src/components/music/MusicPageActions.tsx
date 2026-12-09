'use client';

import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/components';
import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { useSession } from '@/modules/auth/authClient';
import { useAuthModal } from '@/modules/auth/components/AuthModalProvider';
import {
  formatFavouriteCount,
  useTrackFavourite,
  useTrackFavouriteCount,
} from '@/modules/favourites';
import { PlayInPlayerButton } from '@/modules/player';
import { faDownload, faShareNodes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Popover } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';

// ----------------------------------------------------------------------

export function MusicPageActions({
  className,
  artist,
  slug,
  title,
}: {
  artist: string;
  className?: string;
  slug: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);
  const downloadLinkRef = useRef<HTMLAnchorElement>(null);
  const pendingDownloadRef = useRef(false);
  const authPromptedRef = useRef(false);
  const { data: session, isPending: isSessionPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const favourite = useTrackFavourite(slug);
  const favouriteCount = useTrackFavouriteCount(slug);
  const filename = `${safeFilename(`${artist} - ${title}`)}.mp3`;
  const downloadUrl = `/api/stream/music/${encodeURIComponent(slug)}?download=1`;
  let favouriteCountLabel = '';
  if (favouriteCount.error) {
    // favouriteCountLabel = 'Unavailable';
  } else if (favouriteCount.count !== null) {
    favouriteCountLabel = formatFavouriteCount(favouriteCount.count);
  }

  useEffect(() => {
    if (!pendingDownloadRef.current || isSessionPending) return;

    if (session?.user) {
      pendingDownloadRef.current = false;
      authPromptedRef.current = false;
      downloadLinkRef.current?.click();
    } else if (!authPromptedRef.current) {
      authPromptedRef.current = true;
      openAuthModal('signin');
    }
  }, [isSessionPending, openAuthModal, session?.user]);

  function handleDownloadClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (session?.user && !isSessionPending) {
      trackEvent('music_download', { item_id: slug, file_name: filename });
      return;
    }

    event.preventDefault();
    pendingDownloadRef.current = true;
    authPromptedRef.current = false;
    if (!isSessionPending && !authPromptedRef.current) {
      authPromptedRef.current = true;
      openAuthModal('signin');
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}`);
      setCopied(true);
      trackEvent('music_share', { item_id: slug, method: 'copy_link' });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={cn('mt-6 flex flex-wrap items-center gap-3', className)}>
      <PlayInPlayerButton slug={slug} />

      <Tooltip>
        <TooltipTrigger asChild>
          <FavoriteButton
            className="h-10 min-w-10 rounded-full px-3"
            actionLabel={favourite.actionLabel}
            isFavourite={favourite.isFavourite}
            isBusy={favourite.isRefreshing || favourite.isPending}
            isLoading={favourite.isLoading}
            label={favouriteCount.count === 0 ? undefined : favouriteCountLabel}
            onToggle={favourite.toggle}
            variant="outline"
          />
        </TooltipTrigger>
        <TooltipContent side="top">{favourite.actionLabel}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            className="h-10 gap-2 rounded-full px-4"
            aria-label="Download"
            asChild
          >
            <a
              ref={downloadLinkRef}
              href={downloadUrl}
              download={filename}
              onClick={handleDownloadClick}
            >
              <FontAwesomeIcon icon={faDownload} />
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Download</TooltipContent>
      </Tooltip>

      <Popover.Root>
        <Tooltip>
          <TooltipTrigger asChild>
            <Popover.Trigger asChild>
              <Button
                type="button"
                variant="outline"
                aria-label="Share"
                className="h-10 gap-2 rounded-full px-4"
              >
                <FontAwesomeIcon icon={faShareNodes} />
              </Button>
            </Popover.Trigger>
          </TooltipTrigger>
          <TooltipContent side="top">Share</TooltipContent>
        </Tooltip>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            aria-label="Share this item"
            className="z-50 rounded-lg border bg-background/90 p-1 text-popover-foreground shadow-md supports-[backdrop-filter]:backdrop-blur-md"
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start px-3"
              onClick={copyLink}
            >
              {copied ? 'Link Copied' : 'Copy link'}
            </Button>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

// ----------------------------------------------------------------------

function safeFilename(value: string) {
  return (
    value
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N} ._-]/gu, '')
      .replace(/\s+/g, ' ')
      .replace(/[. ]+$/g, '')
      .trim() || 'audio'
  );
}
