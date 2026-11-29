'use client';

import { Button, useAppRouter, usePageCollapse } from '@/components';
import { IconButton } from '@/components/buttons/IconButton';
import { trackEvent } from '@/lib/analytics';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { signOut, useAuthModal, useSession } from '@/modules/auth';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// ----------------------------------------------------------------------

export function MenuPopover({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const router = useAppRouter();
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null);
  const [panelRect, setPanelRect] = useState<DOMRect | null>(null);
  const { collapsed, setCollapsed, toggleCollapsed } = usePageCollapse();
  const menuItemClickCallback = () => {
    setCollapsed(false);
    setOpen(false);
  };
  const { data: session, isPending } = useSession();
  const { openAuthModal } = useAuthModal();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const popoverStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!triggerRect) return undefined;

    const gap = 8;
    const width = panelRect?.width ?? 0;

    const unclampedLeft = triggerRect.left;
    const left =
      width > 0
        ? Math.max(8, Math.min(window.innerWidth - width - 8, unclampedLeft))
        : Math.max(8, unclampedLeft);

    const top = triggerRect.top - gap; // translateY with CSS
    return { left, top, position: 'fixed' };
  }, [panelRect?.width, triggerRect]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl || !panelEl) return;

    const measure = () => {
      setTriggerRect(triggerEl.getBoundingClientRect());
      setPanelRect(panelEl.getBoundingClientRect());
    };

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      trackEvent('navigation_menu_item_click', { item_name: 'logout' });
      await signOut();
      setOpen(false);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <div ref={triggerRef} className="inline-flex">
        <IconButton
          className="h-11 w-11"
          icon={faBars}
          iconClassName="size-5"
          label="Navigate"
          type="button"
          variant="ghost"
          aria-controls={contentId}
          aria-expanded={open}
          onClick={() => {
            trackEvent('navigation_menu_click', { action: open ? 'close' : 'open' });
            setOpen((v) => !v);
          }}
        />
      </div>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={contentId}
            ref={panelRef}
            style={popoverStyle}
            className={cn(
              'z-50 -translate-y-full',
              'inline-flex flex-col',
              'max-w-[320px] w-max',
              'rounded-lg border bg-background/80 p-1 text-popover-foreground shadow-md supports-[backdrop-filter]:backdrop-blur-md'
            )}
          >
            {/* Music index */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start px-3"
              onClick={() => {
                trackEvent('navigation_menu_item_click', { item_name: 'music' });
                router.push(ROUTES.music().root);
                menuItemClickCallback();
              }}
            >
              Music
            </Button>

            {/* Playlist */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start px-3"
              onClick={() => {
                trackEvent('navigation_menu_item_click', { item_name: 'playlist' });
                router.push('/playlist');
                menuItemClickCallback();
              }}
            >
              Playlist
            </Button>

            {/* Favourites */}
            {/* <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start px-3"
              onClick={() => {
                trackEvent('navigation_menu_item_click', { item_name: 'favourites' });
                router.push('/favourites');
                menuItemClickCallback();
              }}
            >
              Favourites
            </Button> */}

            {/* Placeholder until we can determine logged in state   */}
            {isPending && (
              <div
                aria-hidden="true"
                className="mx-3 my-1.5 h-5 w-20 animate-pulse rounded bg-muted"
              />
            )}

            {/* Login */}
            {!isPending && !session?.user && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="justify-start px-3"
                onClick={() => {
                  trackEvent('navigation_menu_item_click', { item_name: 'login' });
                  setOpen(false);
                  openAuthModal('signin');
                }}
              >
                Log in
              </Button>
            )}

            {/* Logout */}
            {!isPending && session?.user && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSigningOut}
                className="justify-start px-3"
                onClick={handleSignOut}
              >
                {isSigningOut ? 'Logging out …' : 'Log out'}
              </Button>
            )}

            {/* Divider */}
            <div role="separator" className="my-1 h-px w-full bg-border" />

            {/* Collapse / expand page */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start px-3"
              onClick={() => {
                trackEvent('navigation_menu_item_click', {
                  item_name: collapsed ? 'expand_page' : 'collapse_page',
                });
                toggleCollapsed();
                setOpen(false);
              }}
            >
              {collapsed ? 'Expand page' : 'Collapse page'}
            </Button>
          </div>,
          document.body
        )}
    </div>
  );
}
