import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import * as React from 'react';

// ----------------------------------------------------------------------

/** Shared Tailwind classes for the Button's visual and size variants. */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition duration-500 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/60',
        outline:
          'border-border bg-background hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost:
          'hover:border-border hover:bg-background aria-expanded:bg-accent aria-expanded:text-accent-foreground',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'text-link underline-offset-4 hover:underline',
      },
      size: {
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-2 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        md: 'h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        lg: 'h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        'icon-sm':
          'size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg',
        'icon-md': 'size-8',
        'icon-lg': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
    },
  }
);

/** Available Button size options, including text and icon-only dimensions. */
export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

/** Available Button visual treatments. */
export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];

/** Props accepted by the Button component. */
type ButtonComponentProps = React.ComponentProps<'button'> & {
  /** Render the single child through Radix Slot, merging Button props onto it. */
  asChild?: boolean;
  /** Controls the button's height, padding, and default icon dimensions. */
  size?: ButtonSize;
  /** Controls the button's visual treatment. */
  variant?: ButtonVariant;
};

/** Renders a button with shared visual variants and sizing options. */
function Button({
  asChild = false,
  className,
  disabled,
  size,
  type = 'button',
  variant = 'outline',
  ...props
}: ButtonComponentProps) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      aria-disabled={disabled}
      className={cn(buttonVariants({ className, size, variant }))}
      data-size={size}
      data-slot="button"
      data-variant={variant}
      disabled={disabled}
      type={type}
      {...props}
    />
  );
}

export { Button, buttonVariants };

/*
 * Retained for reference: ComponentPropsWithoutRef stripped `ref`, which
 * blocked React 19 ref forwarding through composite
 */
/** Props accepted by Button, excluding a forwarded ref. */
// export type ButtonProps = React.ComponentPropsWithoutRef<typeof Button>;

/** Props accepted by Button. */
export type ButtonProps = ButtonComponentProps;
