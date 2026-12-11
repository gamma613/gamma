'use client';

import { Button, type ButtonProps } from '@/components/buttons/Button';
import { FavouriteIcon } from '@/components/Icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

/** Props for the shared favourite toggle button. */
type FavouriteButtonProps = Omit<ButtonProps, 'asChild' | 'onClick' | 'size'> & {
  /** Standardized button label from the favourite hook. */
  actionLabel: string;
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
  /** Shows a stable Favourite label when no custom label is supplied. */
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

export const FavouriteButton = forwardRef<HTMLButtonElement, FavouriteButtonProps>(
  function FavoriteButton(
    {
      className,
      disabled = false,
      actionLabel,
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
    return (
      <Tooltip>
        <TooltipTrigger asChild>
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
            <FavouriteIcon
              iconSize={iconSize ?? size}
              isFavourite={isFavourite}
              isLoading={isLoading}
            />
            {label !== undefined ? (
              <span className="tabular-nums">{isLoading ? '...' : label}</span>
            ) : (
              showLabel && <span>Favourite</span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{actionLabel}</TooltipContent>
      </Tooltip>
    );
  }
);
