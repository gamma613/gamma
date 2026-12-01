'use client';

import { Button, type ButtonProps } from '@/components/buttons/Button';
import { cn } from '@/lib/utils';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { forwardRef, useEffect, useRef, useState } from 'react';

type FavoriteButtonProps = Omit<ButtonProps, 'asChild' | 'onClick' | 'size'> & {
  iconSize?: 'sm' | 'md' | 'lg';
  isFavourite: boolean;
  isLoading?: boolean;
  label?: string;
  onToggle: () => void;
  pending?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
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
      isLoading = false,
      label,
      onToggle,
      pending = false,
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

    const actionLabel = isFavourite ? 'Remove from favourites' : 'Add to favourites';

    return (
      <Button
        {...buttonProps}
        ref={ref}
        aria-label={actionLabel}
        aria-pressed={isFavourite}
        aria-busy={isLoading || pending}
        className={cn('gap-2', className)}
        disabled={disabled || isLoading || pending}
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
          <span className="tabular-nums">{label}</span>
        ) : (
          showLabel && <span>{isFavourite ? 'Unfavourite' : 'Favourite'}</span>
        )}
      </Button>
    );
  }
);
