'use client';

import { Button, type ButtonProps } from '@/components/buttons/Button';
import { cn } from '@/lib/utils';
import { faCommentDots } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { forwardRef } from 'react';

/** Props for the shared comment trigger button. */
type CommentButtonProps = Omit<ButtonProps, 'asChild' | 'onClick' | 'size'> & {
  /** Icon dimensions, independent of the button size. */
  iconSize?: 'sm' | 'md' | 'lg';
  /** Standardized accessible label for the button. */
  actionLabel: string;
  /** Optional trailing text, such as a formatted comment count. */
  label?: string;
  /** Initiates a comment action. */
  onComment: () => void;
  /** Shows the actionLabel text when no custom label is supplied. */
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

export const CommentButton = forwardRef<HTMLButtonElement, CommentButtonProps>(
  function CommentButton(
    {
      className,
      disabled = false,
      actionLabel,
      iconSize,
      label,
      onComment,
      showLabel = false,
      size = 'md',
      variant = 'ghost',
      ...buttonProps
    },
    ref
  ) {
    const displayLabel = label ?? (showLabel ? actionLabel : undefined);

    return (
      <Button
        {...buttonProps}
        ref={ref}
        type="button"
        aria-label={actionLabel}
        className={cn('gap-2', className)}
        disabled={disabled}
        onClick={onComment}
        size={buttonSizeBySize[size]}
        variant={variant}
      >
        <FontAwesomeIcon
          aria-hidden="true"
          className={cn(iconClassNameBySize[iconSize ?? size], 'shrink-0')}
          icon={faCommentDots}
        />
        {displayLabel ? <span className="text-xs font-medium">{displayLabel}</span> : null}
      </Button>
    );
  }
);
