import { faHeart } from '@fortawesome/free-solid-svg-icons';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { IconButton, type IconButtonProps } from './IconButton';

// ----------------------------------------------------------------------

const ICON_SIZES: NonNullable<IconButtonProps['iconSize']>[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const SIZES: NonNullable<IconButtonProps['size']>[] = ['icon-xs', 'icon-sm', 'icon-md', 'icon-lg'];

const VARIANTS: NonNullable<IconButtonProps['variant']>[] = [
  'primary',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link',
];

// ----------------------------------------------------------------------

const meta = {
  title: 'Components/Buttons/IconButton',
  component: IconButton,
  argTypes: {
    // Controls table renders these in this exact order first:
    variant: {
      control: {
        type: 'select',
        labels: { undefined: '(undefined / default)' },
      },
      options: ['undefined', ...VARIANTS],
      mapping: { undefined: undefined },
    },
    size: {
      control: {
        type: 'select',
        labels: { undefined: '(undefined / default)' },
      },
      options: ['undefined', ...SIZES],
      mapping: { undefined: undefined },
    },
    iconSize: {
      control: {
        type: 'select',
        labels: { undefined: '(undefined / default)' },
      },
      options: ['undefined', ...ICON_SIZES],
      mapping: { undefined: undefined },
    },

    label: {},
    icon: {},
    // All remaining ButtonProps / IconButtonProps follow automatically below
  },
  args: {
    variant: undefined,
    size: undefined,
    label: 'Favourite',
    icon: faHeart,
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SizesXVariants: Story = {
  render: (args) => (
    <div className="grid grid-cols-[auto_repeat(6,minmax(0,1fr))] items-center gap-4">
      <div data-note="intentionally blank placeholder" />
      {VARIANTS.map((variant) => (
        <div key={variant} className="text-center text-xs font-medium text-muted-foreground">
          {variant}
        </div>
      ))}

      {SIZES.map((size) => (
        <div key={size} className="contents">
          <div className="text-xs font-medium text-muted-foreground">{size}</div>
          {VARIANTS.map((variant) => (
            <div key={`${size}-${variant}`} className="flex justify-center">
              <IconButton {...args} size={size} variant={variant} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const SizesXIconSizes: Story = {
  render: (args) => (
    <div className="grid grid-cols-[auto_repeat(5,minmax(0,1fr))] items-center gap-4">
      <div data-note="intentionally blank placeholder" />
      {ICON_SIZES.map((iconSize) => (
        <div key={iconSize} className="text-center text-xs font-medium text-muted-foreground">
          {iconSize}
        </div>
      ))}

      {SIZES.map((size) => (
        <div key={size} className="contents">
          <div className="text-xs font-medium text-muted-foreground">{size}</div>
          {ICON_SIZES.map((iconSize) => (
            <div key={`${size}-${iconSize}`} className="flex justify-center">
              <IconButton {...args} size={size} iconSize={iconSize} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
