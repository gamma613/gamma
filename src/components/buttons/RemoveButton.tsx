'use client';

import { cn } from '@/lib/utils';
import { faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { IconTooltipButton, IconTooltipButtonProps } from './IconTooltipButton';

// ----------------------------------------------------------------------

type Props = Omit<IconTooltipButtonProps, 'icon' | 'label'> & {
  label?: string;
};

export function RemoveButton({
  className,
  label = 'Remove',
  variant = 'ghost',
  ...buttonProps
}: Props) {
  return (
    <IconTooltipButton
      className={cn('text-muted-foreground hover:text-foreground', className)}
      label={label}
      icon={faCircleXmark}
      variant={variant}
      {...buttonProps}
    />
  );
}
