'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/Accordion';
import { IconRenderer, type IconSource } from '@/components/Icons';
import { AppLink } from '@/components/navigation/AppLink';
import { cn } from '@/lib/utils';
import { useState, type ReactElement, type ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger, type PopoverContentProps } from './Popover';
import { Tooltip, TooltipContent, TooltipTrigger } from './Tooltip';

// ----------------------------------------------------------------------

/** Stable identity shared by all popover menu item variants. */
type PopoverMenuItemIdentity = {
  /** Stable identifier unique among the menu's sibling items. */
  id: string;
};

/** Common fields for labeled items that can display an icon. */
type PopoverMenuLabeledItem = PopoverMenuItemIdentity & {
  /** Optional leading Font Awesome icon or custom icon element. */
  icon?: IconSource;
  /** Visible text for the menu item. */
  label: string;
};

/** A navigational link displayed as a row in a popover menu. */
export type PopoverMenuLink = PopoverMenuLabeledItem & {
  /** Destination URL for the link. */
  href: string;
  /** Called when the link starts same-tab navigation. */
  onNavigate?: () => void;
  /** Identifies this item as a navigational link. */
  type: 'link';
};

/** An accordion-only parent with links or actions as its children. */
type PopoverMenuAccordion = PopoverMenuLabeledItem & {
  /** Items revealed when this item is expanded. */
  children: (PopoverMenuAction | PopoverMenuLink | PopoverMenuCustom)[];
  /** Identifies this item as an accordion parent. */
  type: 'accordion';
};

/** A button action that optionally closes the popover after its handler runs. */
type PopoverMenuAction = PopoverMenuLabeledItem & {
  /** Exposes the action's busy state to assistive technology. */
  ariaBusy?: boolean;
  /** Accessible label for the action button. */
  ariaLabel?: string;
  /** Exposes a pressed state for toggle actions. */
  ariaPressed?: boolean;
  /** Whether to close the popover after selecting. Defaults to true. */
  closeOnSelect?: boolean;
  /** Prevents selecting this action. */
  disabled?: boolean;
  /** Action to run when the row is activated. */
  onSelect: () => void | Promise<void>;
  /** Identifies this item as a button action. */
  type: 'action';
};

/** A visual separator between related menu items. */
type PopoverMenuSeparator = PopoverMenuItemIdentity & {
  /** Identifies this item as a visual separator. */
  type: 'separator';
};

/** Custom content for loading states or other non-interactive menu rows. */
type PopoverMenuCustom = PopoverMenuItemIdentity & {
  /** Caller-provided content rendered as a menu row. */
  content: ReactNode;
  /** Identifies this item as custom content. */
  type: 'custom';
};

/** Supported top-level menu entries: links, accordion groups, or actions. */
export type PopoverMenuItem =
  | PopoverMenuLink
  | PopoverMenuAccordion
  | PopoverMenuAction
  | PopoverMenuSeparator
  | PopoverMenuCustom;

/** Configuration for a popover menu and its trigger. */
type PopoverMenuProps = {
  /** Alignment of the panel relative to its trigger. */
  align?: PopoverContentProps['align'];
  /** Additional classes applied to the popover panel. */
  className?: string;
  /** Optionally wrap the item list with caller-provided semantics. */
  contentWrapper?: (content: ReactNode) => ReactNode;
  /** Additional classes applied to each interactive menu item. */
  itemClassName?: string;
  /** Rows to render in the menu. */
  items: PopoverMenuItem[];
  /** Accessible name for the popover surface. */
  label: string;
  /** Called when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Render the popover in a portal, outside surrounding stacking contexts. */
  portalled?: boolean;
  /** Side of the trigger on which to place the panel. */
  side?: PopoverContentProps['side'];
  /** Distance in pixels between the trigger and the panel. */
  sideOffset?: number;
  /** Single element used as the popover trigger. */
  trigger: ReactElement;
  /** Optional accessible tooltip shown for the popover trigger. */
  triggerTooltip?: string;
};

/** Renders an accessible popover menu and its configured items. */
export function PopoverMenu({
  align = 'start',
  className,
  contentWrapper,
  itemClassName: additionalItemClassName,
  items,
  label,
  onOpenChange,
  portalled = false,
  side = 'top',
  sideOffset = 8,
  trigger,
  triggerTooltip,
}: PopoverMenuProps) {
  const [open, setOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | undefined>();
  /** Updates the menu state and notifies an optional open-state listener. */
  const setPopoverOpen = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };
  const itemClassName = cn(baseItemClassName, additionalItemClassName);
  const menuList = (
    <Accordion
      collapsible
      className="divide-y-0"
      onValueChange={setExpandedItem}
      type="single"
      value={expandedItem}
    >
      <ul>
        {items.map((item) => {
          if (item.type === 'link') {
            // Link: navigate and close the popover.
            return (
              <li key={item.id}>
                <AppLink
                  className={itemClassName}
                  href={item.href}
                  onNavigate={() => {
                    item.onNavigate?.();
                    setPopoverOpen(false);
                  }}
                >
                  <MenuItemIcon icon={item.icon} />
                  {item.label}
                </AppLink>
              </li>
            );
          }

          if (item.type === 'accordion') {
            const isExpanded = expandedItem === item.id;
            // Accordion: reveal a nested group of menu items.
            return (
              <li key={item.id}>
                <AccordionItem value={item.id}>
                  <AccordionTrigger className={cn(itemClassName, 'justify-between')}>
                    <MenuItemIcon icon={item.icon} />
                    <span className="flex-1">{item.label}</span>
                  </AccordionTrigger>
                  <AccordionContent className="p-0" forceMount hidden={!isExpanded}>
                    <ul aria-label={`${item.label} items`} className="pl-3">
                      {item.children.map((child) => {
                        let childContent: ReactNode;
                        if (child.type === 'link') {
                          childContent = (
                            <AppLink
                              className={itemClassName}
                              href={child.href}
                              onNavigate={() => {
                                child.onNavigate?.();
                                setPopoverOpen(false);
                              }}
                            >
                              <MenuItemIcon icon={child.icon} />
                              {child.label}
                            </AppLink>
                          );
                        } else if (child.type === 'custom') {
                          childContent = child.content;
                        } else {
                          childContent = (
                            <MenuActionItem
                              item={child}
                              itemClassName={itemClassName}
                              onClose={() => setPopoverOpen(false)}
                            />
                          );
                        }

                        return <li key={child.id}>{childContent}</li>;
                      })}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </li>
            );
          }

          if (item.type === 'separator') {
            // Separator: visually divide related menu items.
            return (
              <li key={item.id}>
                <div className="h-px w-full bg-border" role="separator" />
              </li>
            );
          }

          if (item.type === 'custom') {
            // Custom: render caller-provided content within the menu list.
            return <li key={item.id}>{item.content}</li>;
          }

          // Default: button
          return (
            <li key={item.id}>
              <MenuActionItem
                item={item}
                itemClassName={itemClassName}
                onClose={() => setPopoverOpen(false)}
              />
            </li>
          );
        })}
      </ul>
    </Accordion>
  );
  const content = contentWrapper ? contentWrapper(menuList) : menuList;

  return (
    <Popover onOpenChange={setPopoverOpen} open={open}>
      {triggerTooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="top">{triggerTooltip}</TooltipContent>
        </Tooltip>
      ) : (
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      )}
      <PopoverContent
        align={align}
        aria-label={label}
        className={cn(
          'max-h-[min(70vh,32rem)] max-w-[calc(100vw-1rem)] overflow-auto p-0',
          className
        )}
        forceMount
        hidden={!open}
        portalled={portalled}
        side={side}
        sideOffset={sideOffset}
      >
        {content}
      </PopoverContent>
    </Popover>
  );
}

// ----------------------------------------------------------------------

const baseItemClassName =
  'flex w-full items-center gap-2 px-3 py-2 text-left text-[0.8rem] font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50';

/** Renders an optional leading menu icon. */
function MenuItemIcon({ icon }: { icon?: IconSource }) {
  if (!icon) return null;
  return <IconRenderer className="h-[1.25em] w-[1.25em] shrink-0" icon={icon} />;
}

/** Renders a styled menu action with optional toggle semantics and tooltip. */
function MenuActionItem({
  item,
  itemClassName,
  onClose,
}: {
  item: PopoverMenuAction;
  itemClassName: string;
  onClose: () => void;
}) {
  return (
    <button
      aria-busy={item.ariaBusy}
      aria-label={item.ariaLabel}
      aria-pressed={item.ariaPressed}
      className={cn('cursor-pointer', itemClassName)}
      disabled={item.disabled}
      onClick={async () => {
        await item.onSelect();
        if (item.closeOnSelect !== false) onClose();
      }}
      type="button"
    >
      <MenuItemIcon icon={item.icon} />
      {item.label}
    </button>
  );
}
