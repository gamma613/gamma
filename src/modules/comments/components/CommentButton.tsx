'use client';

import {
  Button,
  IconButton,
  IconRenderer,
  IconTooltipButton,
  type ButtonProps,
  type IconButtonProps,
  type IconSize,
  type IconTooltipButtonProps,
} from '@/components';
import { faCommentDots } from '@fortawesome/free-solid-svg-icons';

// ----------------------------------------------------------------------

/** Shared props for comment triggers. */
export type CommentTriggerProps = {
  /** Icon dimensions, independent of the button size. */
  iconSize?: IconSize;
  /**
   * Accessible label on icon-only variants, or visible text on `CommentButton`.
   * @default 'Add a comment'
   */
  label?: string;
};

// ----------------------------------------------------------------------

/** Props for an icon-only comment trigger button without a tooltip. */
export type CommentIconButtonProps = Omit<IconButtonProps, 'icon' | 'iconSize' | 'label'> &
  CommentTriggerProps;

/** Renders an icon-only comment trigger button without a tooltip. */
export function CommentIconButton({
  iconSize,
  label = 'Add a comment',
  ...iconButtonProps
}: CommentIconButtonProps) {
  return <IconButton {...iconButtonProps} icon={faCommentDots} iconSize={iconSize} label={label} />;
}

// ----------------------------------------------------------------------

/** Props for an icon-only comment trigger button with a tooltip. */
export type CommentIconTooltipButtonProps = Omit<
  IconTooltipButtonProps,
  'icon' | 'iconSize' | 'label'
> &
  CommentTriggerProps;

/** Renders an icon-only comment trigger button with a tooltip. */
export function CommentIconTooltipButton({
  iconSize,
  label = 'Add a comment',
  tooltipContentProps,
  ...iconButtonProps
}: CommentIconTooltipButtonProps) {
  return (
    <IconTooltipButton
      {...iconButtonProps}
      icon={faCommentDots}
      iconSize={iconSize}
      label={label}
      tooltipContentProps={{ side: 'top', ...tooltipContentProps }}
    />
  );
}

// ----------------------------------------------------------------------

/**
 * Props for a comment button displaying both the comment icon and visible text
 * or count.
 */
export type CommentButtonProps = Omit<ButtonProps, 'children'> &
  CommentTriggerProps & {
    /** Optional numeric count displayed instead of `label`. */
    count?: number;
  };

/** Renders a button with the comment icon and visible text or count. */
export function CommentButton({
  count,
  disabled = false,
  iconSize,
  label = 'Add a comment',
  ...buttonProps
}: CommentButtonProps) {
  const displayText = count !== undefined ? String(count) : label;
  const content = (
    <>
      <IconRenderer data-icon="inline-start" icon={faCommentDots} size={iconSize} />
      <span>{displayText}</span>
    </>
  );

  return (
    <Button {...buttonProps} aria-label={label} disabled={disabled}>
      {content}
    </Button>
  );
}
