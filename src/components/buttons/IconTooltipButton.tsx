import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipContentProps,
  type TooltipProps,
} from '../Tooltip';
import { IconButton, type IconButtonProps } from './IconButton';

// ----------------------------------------------------------------------

/** Props for an icon-only button paired with a hover/focus tooltip. */
export type IconTooltipButtonProps = IconButtonProps & {
  /** Additional props forwarded to `TooltipContent`. */
  tooltipContentProps?: Omit<TooltipContentProps, 'children'>;
  /** Additional props forwarded to the root `Tooltip`. */
  tooltipProps?: Omit<TooltipProps, 'children'>;
};

/**
 * Renders an `IconButton` whose `label` supplies both the accessible name
 * and a tooltip.
 */
export function IconTooltipButton({
  label,
  tooltipContentProps,
  tooltipProps,
  ...iconButtonProps
}: IconTooltipButtonProps) {
  return (
    <Tooltip {...tooltipProps}>
      <TooltipTrigger asChild>
        <IconButton label={label} {...iconButtonProps} />
      </TooltipTrigger>
      <TooltipContent {...tooltipContentProps}>{label}</TooltipContent>
    </Tooltip>
  );
}
