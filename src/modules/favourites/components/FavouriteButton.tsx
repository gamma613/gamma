'use client';

import { IconSize, iconSizeForButtonSize } from '@/components';
import { TooltipButton, type TooltipButtonProps } from '@/components/buttons/TooltipButton';
import { cn } from '@/lib/utils';
import { FavouriteIcon } from './FavouriteIcon';

// ----------------------------------------------------------------------

export type FavouriteLabelPosition = 'top' | 'bottom' | 'left' | 'right';

/** Props for a button that toggles a track's favourite state and displays a status tooltip. */
export type FavouriteButtonProps = Omit<
  TooltipButtonProps,
  'aria-busy' | 'aria-pressed' | 'children' | 'label'
> & {
  /** Optional classes applied to the heart icon. */
  iconClassName?: string;
  /** Icon dimensions, independent of the button size. */
  iconSize?: IconSize;
  /** Whether a favourite update or background refresh is in progress. */
  isBusy?: boolean;
  /** Whether the current track is favourited. */
  isFavourite: boolean;
  /** Whether the favourite state is loading. */
  isLoading?: boolean;
  /** Optional trailing/adjacent text, such as a formatted favourite count. */
  label?: string;
  /**
   * Placement of `label` relative to the heart icon when `label` is provided.
   * @default 'right'
   */
  labelPosition?: FavouriteLabelPosition;
  /** Standardized button label from the favourite hook (used for `aria-label` and tooltip). */
  tooltipLabel: string;
};

/**
 * Renders a favourite toggle button with an animated heart icon, optional count
 * label, and a tooltip displaying `tooltipLabel`.
 */
export function FavouriteButton({
  className,
  disabled = false,
  iconClassName,
  iconSize,
  isBusy = false,
  isFavourite,
  isLoading = false,
  label,
  labelPosition = 'right',
  ref,
  size,
  tooltipContentProps,
  tooltipLabel,
  ...buttonProps
}: FavouriteButtonProps) {
  const isVertical = labelPosition === 'top' || labelPosition === 'bottom';
  const isLabelFirst = labelPosition === 'left' || labelPosition === 'top';

  const dataIcon = ((): 'inline-start' | 'inline-end' | undefined => {
    if (!label || isVertical) return undefined;
    return labelPosition === 'right' ? 'inline-start' : 'inline-end';
  })();

  const effectiveIconSize = (() => {
    if (iconSize !== undefined) return iconSize;
    if (size) return iconSizeForButtonSize(size);
  })();

  const iconNode = (
    <FavouriteIcon
      className={iconClassName}
      data-icon={dataIcon}
      iconSize={effectiveIconSize}
      isFavourite={isFavourite}
      isLoading={isLoading}
    />
  );

  const labelNode = label ? <span>{label}</span> : null;

  return (
    <TooltipButton
      {...buttonProps}
      ref={ref}
      aria-busy={isLoading || isBusy}
      aria-pressed={isFavourite}
      className={cn(isVertical && 'h-auto flex-col py-1.5', className)}
      disabled={disabled || isLoading || isBusy}
      label={tooltipLabel}
      tooltipContentProps={{ side: 'top', ...tooltipContentProps }}
      type="button"
      size={size}
    >
      {isLabelFirst ? (
        <>
          {labelNode}
          {iconNode}
        </>
      ) : (
        <>
          {iconNode}
          {labelNode}
        </>
      )}
    </TooltipButton>
  );
}
