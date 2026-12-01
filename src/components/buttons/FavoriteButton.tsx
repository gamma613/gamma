'use client';

import { Button } from '@/components/buttons/Button';
import { cn } from '@/lib/utils';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';

type FavoriteButtonProps = {
  className?: string;
  disabled?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
};

const buttonSizeBySize = {
  sm: 'sm',
  md: 'default',
  lg: 'lg',
} as const;

const iconClassNameBySize = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-5',
} as const;

export function FavoriteButton({
  className,
  disabled = false,
  showLabel = false,
  size = 'md',
}: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [animation, setAnimation] = useState<'pop' | 'breaking' | null>(null);

  useEffect(() => {
    if (!animation) return;
    const timeout = window.setTimeout(() => setAnimation(null), 700);
    return () => window.clearTimeout(timeout);
  }, [animation]);

  const actionLabel = isFavorite ? 'Remove from favourites' : 'Add to favourites';

  return (
    <Button
      aria-label={actionLabel}
      aria-pressed={isFavorite}
      className={cn('gap-2', className)}
      disabled={disabled}
      onClick={() => {
        setIsFavorite((favorite) => {
          setAnimation(favorite ? 'breaking' : 'pop');
          return !favorite;
        });
      }}
      size={buttonSizeBySize[size]}
      variant="ghost"
    >
      <span className="favorite-heart relative inline-flex shrink-0">
        <FontAwesomeIcon
          aria-hidden="true"
          className={cn(
            iconClassNameBySize[size],
            'favorite-heart__icon',
            isFavorite ? 'text-rose-500' : 'text-zinc-400',
            !isFavorite && 'dark:text-zinc-500',
            animation === 'pop' && 'favorite-heart__icon--pop',
            animation === 'breaking' && 'favorite-heart__icon--breaking'
          )}
          icon={faHeart}
        />
        {animation === 'breaking' && (
          <>
            <svg
              aria-hidden="true"
              className="favorite-heart__crack absolute inset-0 size-full"
              viewBox="0 0 512 512"
            >
              <path
                d="M259 75 228 146l49 43-52 62 54 43-35 93"
                fill="none"
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="22"
              />
            </svg>
            <span aria-hidden="true" className="favorite-heart__shard favorite-heart__shard--one" />
            <span aria-hidden="true" className="favorite-heart__shard favorite-heart__shard--two" />
          </>
        )}
      </span>
      {showLabel && <span>{isFavorite ? 'Unfavourite' : 'Favourite'}</span>}
    </Button>
  );
}
