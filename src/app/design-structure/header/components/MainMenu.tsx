'use client';

import { PopoverMenu, usePageCollapse, type PopoverMenuItem } from '@/components';
import { IconButton } from '@/components/buttons/IconButton';
import { trackEvent } from '@/lib/analytics';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { signOut, useAuthModal, useSession } from '@/modules/auth';
import {
  faBars,
  faCompress,
  faExpand,
  faHeart,
  faListUl,
  faMusic,
  faRightFromBracket,
  faRightToBracket,
} from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';

// ----------------------------------------------------------------------

export function MainMenu({ className }: { className?: string }) {
  const { collapsed, setCollapsed, toggleCollapsed } = usePageCollapse();
  const { data: session, isPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      trackEvent('navigation_menu_item_click', { item_name: 'logout' });
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  const items: PopoverMenuItem[] = [
    {
      href: ROUTES.music().root,
      icon: faMusic,
      id: 'music',
      label: 'Music',
      onNavigate: () => {
        trackEvent('navigation_menu_item_click', { item_name: 'music' });
        setCollapsed(false);
      },
      type: 'link',
    },
    {
      href: '/playlist',
      icon: faListUl,
      id: 'playlist',
      label: 'Playlist',
      onNavigate: () => {
        trackEvent('navigation_menu_item_click', { item_name: 'playlist' });
        setCollapsed(false);
      },
      type: 'link',
    },
    {
      href: '/favourites',
      icon: faHeart,
      id: 'favourites',
      label: 'Favourites',
      onNavigate: () => {
        trackEvent('navigation_menu_item_click', { item_name: 'favourites' });
        setCollapsed(false);
      },
      type: 'link',
    },
  ];

  if (isPending) {
    items.push({
      content: (
        <div aria-hidden="true" className="mx-3 my-1.5 h-5 w-20 animate-pulse rounded bg-muted" />
      ),
      id: 'auth-loading',
      type: 'custom',
    });
  } else if (session?.user) {
    items.push({
      disabled: isSigningOut,
      icon: faRightFromBracket,
      id: 'logout',
      label: isSigningOut ? 'Logging out …' : 'Log out',
      onSelect: handleSignOut,
      type: 'action',
    });
  } else {
    items.push({
      icon: faRightToBracket,
      id: 'login',
      label: 'Log in',
      onSelect: () => {
        trackEvent('navigation_menu_item_click', { item_name: 'login' });
        openAuthModal('signin');
      },
      type: 'action',
    });
  }

  items.push(
    { id: 'page-actions-divider', type: 'separator' },
    {
      icon: collapsed ? faExpand : faCompress,
      id: 'page-collapse',
      label: collapsed ? 'Expand page' : 'Collapse page',
      onSelect: () => {
        trackEvent('navigation_menu_item_click', {
          item_name: collapsed ? 'expand_page' : 'collapse_page',
        });
        toggleCollapsed();
      },
      type: 'action',
    }
  );

  return (
    <PopoverMenu
      align="start"
      className={cn('w-max max-w-[320px]', className)}
      contentWrapper={(content) => <nav aria-label="Primary navigation">{content}</nav>}
      items={items}
      label="Main navigation menu"
      side="top"
      sideOffset={8}
      trigger={
        <IconButton
          className="h-11 w-11"
          icon={faBars}
          iconClassName="size-5"
          label="Navigate"
          onClick={(event) => {
            const isOpen = event.currentTarget.getAttribute('aria-expanded') === 'true';
            trackEvent('navigation_menu_click', { action: isOpen ? 'close' : 'open' });
          }}
          type="button"
          variant="ghost"
        />
      }
    />
  );
}
