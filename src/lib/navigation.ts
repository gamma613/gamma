import type { LinkProps } from 'next/link';

// ----------------------------------------------------------------------

export type NavigationHref = LinkProps['href'];

const DUMMY_ORIGIN = 'https://navigation.local';

function toUrlString(href: NavigationHref, base: URL): string | null {
  if (typeof href === 'string') {
    const trimmed = href.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  const pathname = href.pathname ?? base.pathname;
  let search = '';
  if (typeof href.query === 'string') {
    search = href.query.startsWith('?') ? href.query : `?${href.query}`;
  } else if (href.query && typeof href.query === 'object') {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(href.query)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        for (const entry of value) {
          params.append(key, String(entry));
        }
      } else {
        params.set(key, String(value));
      }
    }
    const serialized = params.toString();
    search = serialized ? `?${serialized}` : '';
  }

  let hash = '';
  if (href.hash) {
    hash = href.hash.startsWith('#') ? href.hash : `#${href.hash}`;
  }
  return `${pathname}${search}${hash}`;
}

/**
 * Determines whether navigating to `targetHref` from `currentUrl` should trigger
 * the in-app transition progress bar.
 *
 * Returns false for external origins, non-HTTP schemes (`mailto:`, `tel:`, etc.),
 * hash-only jumps, and links pointing to the current `pathname + search`.
 */
export function shouldStartNavigationProgress(
  targetHref: NavigationHref,
  currentUrl: string
): boolean {
  let base: URL;
  try {
    base = new URL(currentUrl, DUMMY_ORIGIN);
  } catch {
    return false;
  }

  const rawTarget = toUrlString(targetHref, base);
  if (!rawTarget || rawTarget.startsWith('#')) {
    return false;
  }

  let resolved: URL;
  try {
    resolved = new URL(rawTarget, base);
  } catch {
    return false;
  }

  if (resolved.origin !== base.origin) {
    return false;
  }

  if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
    return false;
  }

  return `${resolved.pathname}${resolved.search}` !== `${base.pathname}${base.search}`;
}
