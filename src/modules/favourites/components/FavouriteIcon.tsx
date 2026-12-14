'use client';

import { iconClassNameForSize } from '@/components';
import { cn } from '@/lib/utils';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { IconSize } from '../../../components/Icons/types';

// ----------------------------------------------------------------------

export interface FavouriteIconProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** Optical edge-padding hint read by parent `Button` (`has-data-[icon=...]`). */
  'data-icon'?: 'inline-start' | 'inline-end';
  /** Preset icon dimensions. */
  iconSize?: IconSize;
  /** Whether the current track is favourited. */
  isFavourite: boolean;
  /** Whether the favourite state is loading. */
  isLoading?: boolean;
}

/** Renders the animated heart shared by favourite controls. */
export function FavouriteIcon({
  className,
  iconSize,
  isFavourite,
  isLoading = false,
  ...spanProps
}: FavouriteIconProps) {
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

  return (
    <span
      {...spanProps}
      className={cn(
        'favourite-heart relative inline-flex shrink-0 items-center justify-center',
        className
      )}
      data-size={iconSize}
    >
      <FontAwesomeIcon
        aria-hidden="true"
        className={cn(
          iconSize && iconClassNameForSize(iconSize),
          'favourite-heart__icon',
          isFavourite && 'text-rose-500',
          isLoading && 'favourite-heart__icon--thinking',
          animation === 'pop' && 'favourite-heart__icon--pop',
          animation === 'breaking' && 'favourite-heart__icon--breaking'
        )}
        icon={faHeart}
      />
      {animation === 'breaking' && (
        <>
          <svg
            aria-hidden="true"
            className="favourite-heart__crack absolute inset-0 size-full"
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
          <span aria-hidden="true" className="favourite-heart__shard favourite-heart__shard--one" />
          <span aria-hidden="true" className="favourite-heart__shard favourite-heart__shard--two" />
        </>
      )}
    </span>
  );
}
