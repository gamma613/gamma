'use client';

import { Button, type ButtonProps } from '@/components/buttons/Button';
import { cn } from '@/lib/utils';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { forwardRef, useEffect, useRef, useState } from 'react';

/** Props for the shared favourite toggle button. */
type FavoriteButtonProps = Omit<ButtonProps, 'asChild' | 'onClick' | 'size'> & {
  /** Icon dimensions, independent of the button size. */
  iconSize?: 'sm' | 'md' | 'lg';
  /** Whether the current track is favourited. */
  isFavourite: boolean;
  /** Whether a favourite update or background refresh is in progress. */
  isBusy?: boolean;
  /** Whether the favourite state is loading. */
  isLoading?: boolean;
  /** Optional trailing text, such as a formatted favourite count. */
  label?: string;
  /** Toggles the current track's favourite state. */
  onToggle: () => void;
  /** Shows the Favourite or Unfavourite text when no custom label is supplied. */
  showLabel?: boolean;
  /** Button dimensions; defaults to medium. */
  size?: 'sm' | 'md' | 'lg';
  /** Button visual style; defaults to ghost. */
  variant?: ButtonProps['variant'];
};

const buttonSizeBySize = {
  sm: 'sm',
  md: 'default',
  lg: 'lg',
} as const;

const iconClassNameBySize = {
  sm: '!size-3.5',
  md: '!size-4',
  lg: '!size-5',
} as const;

export const FavoriteButton = forwardRef<HTMLButtonElement, FavoriteButtonProps>(
  function FavoriteButton(
    {
      className,
      disabled = false,
      iconSize,
      isFavourite,
      isBusy = false,
      isLoading = false,
      label,
      onToggle,
      showLabel = false,
      size = 'md',
      variant = 'ghost',
      ...buttonProps
    },
    ref
  ) {
    const [animation, setAnimation] = useState<'pop' | 'breaking' | null>(null);
    const previousFavourite = useRef(isFavourite);

    useEffect(() => {
      if (previousFavourite.current === isFavourite) return;
      previousFavourite.current = isFavourite;
      setAnimation(isFavourite ? 'pop' : 'breaking');
    }, [isFavourite]);

    useEffect(() => {
      if (!animation) return;
      const timeout = window.setTimeout(() => setAnimation(null), 700);
      return () => window.clearTimeout(timeout);
    }, [animation]);

    let actionLabel = '...';
    if (!isLoading) {
      actionLabel = isFavourite ? 'Remove from favourites' : 'Add to favourites';
    }
    let visibleLabel = isFavourite ? 'Unfavourite' : 'Favourite';
    if (isLoading) visibleLabel = '...';

    return (
      <Button
        {...buttonProps}
        ref={ref}
        aria-label={actionLabel}
        aria-pressed={isFavourite}
        aria-busy={isLoading || isBusy}
        className={cn('gap-2', className)}
        disabled={disabled || isLoading || isBusy}
        onClick={onToggle}
        size={buttonSizeBySize[size]}
        variant={variant}
      >
        <span className="favorite-heart relative inline-flex shrink-0">
          <FontAwesomeIcon
            aria-hidden="true"
            className={cn(
              iconClassNameBySize[iconSize ?? size],
              'favorite-heart__icon',
              isFavourite ? 'text-rose-500' : 'text-zinc-400',
              !isFavourite && 'dark:text-zinc-500',
              isLoading && 'favorite-heart__icon--thinking',
              animation === 'pop' && 'favorite-heart__icon--pop',
              animation === 'breaking' && 'favorite-heart__icon--breaking'
            )}
            icon={faHeart}
          />
          {isLoading && (
            <span aria-hidden="true" className="favorite-heart__thought">
              <i />
              <i />
              <i />
            </span>
          )}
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
              <span
                aria-hidden="true"
                className="favorite-heart__shard favorite-heart__shard--one"
              />
              <span
                aria-hidden="true"
                className="favorite-heart__shard favorite-heart__shard--two"
              />
            </>
          )}
        </span>
        {label !== undefined ? (
          <span className="tabular-nums">{isLoading ? '...' : label}</span>
        ) : (
          showLabel && <span>{visibleLabel}</span>
        )}
      </Button>
    );
  }
);
