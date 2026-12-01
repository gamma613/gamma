'use client';

import { PopoverMenu, usePageCollapse, type PopoverMenuItem } from '@/components';
import { FavoriteButton } from '@/components/buttons/FavoriteButton';
import { IconButton } from '@/components/buttons/IconButton';
import { trackEvent } from '@/lib/analytics';
import { ROUTES } from '@/lib/routes';
import { signOut, useAuthModal, useSession } from '@/modules/auth';
import { useTrackFavourite } from '@/modules/favourites';
import { usePlayerMain } from '@/modules/player';
import { usePlayerControlsReady } from '@/modules/player/context/usePlayerControlsReady';
import {
  faBackwardStep,
  faBars,
  faCompress,
  faExpand,
  faForwardStep,
  faHeadphones,
  faHeart,
  faListUl,
  faMusic,
  faPause,
  faPlay,
  faRightFromBracket,
  faRightToBracket,
} from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';

// ----------------------------------------------------------------------

export function MainMenu() {
  const { collapsed, setCollapsed, toggleCollapsed } = usePageCollapse();
  const { data: session, isPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const { isReady } = usePlayerControlsReady();
  const { history, playNext, playPrevious, playing, toggle, track } = usePlayerMain();
  const favourite = useTrackFavourite(track?.slug ?? null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const currentSlug = track?.slug ?? null;
  const hasPreviousTrack =
    Boolean(currentSlug) && history.some((entry) => entry.trackId !== currentSlug);
  const controlsDisabled = !isReady || !track;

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
    // Music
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

    // Playlist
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

    // Current track
    {
      children: [
        {
          closeOnSelect: false,
          disabled: controlsDisabled,
          icon: playing ? faPause : faPlay,
          id: 'current-track-play-pause',
          label: playing ? 'Pause' : 'Play',
          onSelect: () => {
            if (controlsDisabled) return;
            trackEvent('now_playing_control_click', { control: playing ? 'pause' : 'play' });
            toggle();
          },
          type: 'action',
        },
        {
          closeOnSelect: false,
          disabled: controlsDisabled || !hasPreviousTrack,
          icon: faBackwardStep,
          id: 'current-track-previous',
          label: 'Previous track',
          onSelect: () => {
            if (controlsDisabled || !hasPreviousTrack) return;
            trackEvent('now_playing_control_click', { control: 'back' });
            playPrevious();
          },
          type: 'action',
        },
        {
          closeOnSelect: false,
          disabled: controlsDisabled,
          icon: faForwardStep,
          id: 'current-track-next',
          label: 'Next track',
          onSelect: () => {
            if (controlsDisabled) return;
            trackEvent('now_playing_control_click', { control: 'forward' });
            playNext({ preservePlaying: true });
          },
          type: 'action',
        },
        {
          content: (
            <FavoriteButton
              key={currentSlug ?? 'no-track'}
              className="h-auto w-full justify-start rounded-none px-3 py-2 text-left text-md font-medium hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
              disabled={controlsDisabled}
              actionLabel={favourite.actionLabel}
              isFavourite={favourite.isFavourite}
              isBusy={favourite.isRefreshing || favourite.isPending}
              isLoading={favourite.isLoading}
              onToggle={favourite.toggle}
              showLabel
              size="sm"
            />
          ),
          id: 'current-track-favourite',
          type: 'custom',
        },
      ],
      icon: faHeadphones,
      id: 'current-track',
      label: 'Current track',
      type: 'accordion',
    },

    // Favourites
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

  // Separator
  // items.push({ id: 'page-actions-divider', type: 'separator' });

  // Collapse / expand page
  items.push({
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
  });

  // Separator
  // items.push({ id: 'page-actions-divider', type: 'separator' });

  // Login / Logout
  if (isPending) {
    // Cannot determine logged in status yet
    items.push({
      content: (
        <div aria-hidden="true" className="mx-3 my-1.5 h-5 animate-pulse rounded bg-muted" />
      ),
      id: 'auth-loading',
      type: 'custom',
    });
  } else if (session?.user) {
    // Log out
    items.push({
      disabled: isSigningOut,
      icon: faRightFromBracket,
      id: 'logout',
      label: isSigningOut ? 'Logging out …' : 'Log out',
      onSelect: handleSignOut,
      type: 'action',
    });
  } else {
    // Log In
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

  return (
    <PopoverMenu
      align="start"
      className="w-max max-w-[320px]"
      contentWrapper={(content) => <nav aria-label="Primary navigation">{content}</nav>}
      itemClassName="text-md"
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
