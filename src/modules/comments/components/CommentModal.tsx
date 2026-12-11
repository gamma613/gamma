'use client';

import { Button, IconButton } from '@/components';
import { MEDIA_TYPE_ICONS } from '@/lib/config';
import { getMusicItem } from '@/lib/music/getMusicItem';
import { cn } from '@/lib/utils';
import { faClock, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { useCommentsContext } from '../CommentsProvider';
import type { CommentIntent } from '../types';
import { formatCommentTimestamp } from '../utils';

export function CommentModal({
  intent,
  onClose,
}: {
  intent: CommentIntent | null;
  onClose: () => void;
}) {
  const { submitComment } = useCommentsContext();
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (intent) {
      setBody('');
      setError(null);
    }
  }, [intent]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!intent) return;

    const trimmed = body.trim();
    if (!trimmed) {
      setError('Please enter a comment.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const result = await submitComment({
      slug: intent.slug,
      body: trimmed,
      timestampSeconds: intent.timestampSeconds,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onClose();
    const commentId = result.comment.id;
    window.setTimeout(() => {
      document
        .getElementById(`comment-${commentId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }

  const mediaItem = intent?.slug ? getMusicItem(intent.slug) : undefined;
  const title = mediaItem?.title ?? intent?.title;

  return (
    <Dialog.Root open={Boolean(intent)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background p-6 shadow-xl"
          // Prevent closing via esc / click outside
          onEscapeKeyDown={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">Add a comment</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton
                icon={faXmark}
                label="Close comment modal"
                size="icon-sm"
                variant="ghost"
              />
            </Dialog.Close>
          </div>

          <Dialog.Description asChild>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {title ? (
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <FontAwesomeIcon icon={MEDIA_TYPE_ICONS.music} className="size-3.5 shrink-0" />
                  <span className="truncate">{title}</span>
                </span>
              ) : null}
              {intent?.timestampSeconds !== null && intent?.timestampSeconds !== undefined ? (
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  <FontAwesomeIcon icon={faClock} className="size-3.5" />
                  <span>At {formatCommentTimestamp(intent.timestampSeconds)}</span>
                </span>
              ) : null}
            </div>
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Write your comment..."
                autoFocus
                className={cn(
                  'w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring',
                  // Keep controls at 16px to prevent iOS Safari focus zoom.
                  'text-base'
                )}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Comments are reviewed before appearing publicly.
              </p>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Posting...' : 'Post comment'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
