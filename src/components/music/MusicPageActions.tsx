'use client';

import { Button, PopoverMenu, Tooltip, TooltipContent, TooltipTrigger } from '@/components';
import { CommentButton } from '@/components/buttons/CommentButton';
import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { useSession } from '@/modules/auth/authClient';
import { useAuthModal } from '@/modules/auth/components/AuthModalProvider';
import { formatCommentCount, useCommentsContext, useTrackComments } from '@/modules/comments';
import {
  formatFavouriteCount,
  useTrackFavourite,
  useTrackFavouriteCount,
} from '@/modules/favourites';
import { PlayInPlayerButton } from '@/modules/player';
import { faDownload, faLink, faShareNodes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef, useState } from 'react';

// ----------------------------------------------------------------------

const ACTION_BUTTON_CLASS_NAME = 'h-10 min-w-10 rounded-full px-3';

export function MusicPageActions({
  artist,
  className,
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
  const { initiateComment } = useCommentsContext();
  const { count: commentCount } = useTrackComments(slug);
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
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <PlayInPlayerButton slug={slug} />

      <Tooltip>
        <TooltipTrigger asChild>
          <FavoriteButton
            className={ACTION_BUTTON_CLASS_NAME}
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
          <CommentButton
            className={ACTION_BUTTON_CLASS_NAME}
            actionLabel="Comments"
            label={commentCount === 0 ? undefined : formatCommentCount(commentCount)}
            onComment={() => initiateComment({ slug, title })}
            variant="outline"
          />
        </TooltipTrigger>
        <TooltipContent side="top">Add a comment</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            className={ACTION_BUTTON_CLASS_NAME}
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

      <PopoverMenu
        align="start"
        items={[
          {
            closeOnSelect: false,
            icon: faLink,
            id: 'copy-link',
            label: copied ? 'Link Copied' : 'Copy link',
            onSelect: copyLink,
            type: 'action',
          },
        ]}
        label="Share this item"
        triggerTooltip="Share"
        trigger={
          <Button
            type="button"
            variant="outline"
            aria-label="Share"
            className={ACTION_BUTTON_CLASS_NAME}
          >
            <FontAwesomeIcon icon={faShareNodes} />
          </Button>
        }
      />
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
