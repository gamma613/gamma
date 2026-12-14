import { cn } from '@/lib/utils';
import { IconRenderer, type IconProps, type IconSize, type IconSource } from '../Icons';
import { iconSizeForButtonSize } from '../Icons/utils';
import { Button, ButtonProps, ButtonSize } from './Button';

// ----------------------------------------------------------------------

/** Available square icon-only button size presets. */
export type IconButtonSize = Extract<ButtonSize, `icon-${string}`>; // or 'icon-xs'

/** Props for an icon rendered as a button with a tooltip. */
export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'children'> & {
  /** Icon displayed inside the button. */
  icon: IconSource;
  /** Optional classes applied to the icon. */
  iconClassName?: string;
  /** Additional Font Awesome SVG props, including attributes such as `id`. */
  iconProps?: IconProps;
  /** Overrides the suggested icon preset; `null` disables preset sizing. */
  iconSize?: IconSize;
  /** Accessible name (`aria-label`) for the button. */
  label: string;
  /** Square icon-only button size presets. */
  size?: IconButtonSize;
};

/**
 * Renders an icon-only button with a required accessible label (`aria-label`).
 */
export function IconButton({
  icon,
  iconClassName,
  iconProps,
  iconSize,
  label,
  size,
  ...buttonProps
}: IconButtonProps) {
  const effectiveIconSize = (() => {
    if (iconSize !== undefined) return iconSize;
    if (iconProps?.size !== undefined) return iconProps.size;
    if (size) return iconSizeForButtonSize(size);
  })();

  return (
    <Button aria-label={label} size={size} {...buttonProps}>
      <IconRenderer
        className={cn(iconClassName, iconProps?.className)}
        icon={icon}
        iconProps={iconProps}
        size={effectiveIconSize}
      />
    </Button>
  );
}
