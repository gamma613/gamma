'use client';

import { Button, ButtonProps } from '@/components';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAppRouter } from '../hooks';
import { useNavigationHistory } from './NavigationHistoryProvider';

// ----------------------------------------------------------------------

const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

type BackButtonProps = ButtonProps & {
  /**
   * Where to go if `back` is unavailable
   * @default ROUTES.music().root
   */
  fallbackHref?: string;
  /**
   * Hide the button completely when there is no valid in-app history
   * @default false
   */
  hideIfUnavailable?: boolean;
  /**
   * Button label
   * @default 'Back'
   */
  label?: string;
  /**
   * Route(s) already represented in nearby navigation (e.g. first breadcrumb item).
   * If `router.back()` would go to one of these routes, the button hides to avoid duplication.
   */
  redundantHrefs?: string | string[];
};

/**
 * Renders a backward navigation button that navigates via browser history when
 * valid in-app history exists, falling back to `fallbackHref` otherwise.
 * Automatically hides when no valid history is available or when the target
 * matches `redundantHrefs`.
 */
export function BackButton({
  className,
  // Default for now as there's no other use case
  fallbackHref = ROUTES.music().root,
  hideIfUnavailable = false,
  label = 'Back',
  onClick,
  redundantHrefs,
  ...props
}: BackButtonProps) {
  const router = useAppRouter();
  const { canGoBack, previousPath } = useNavigationHistory();

  const redundantList = Array.isArray(redundantHrefs)
    ? redundantHrefs
    : redundantHrefs
      ? [redundantHrefs]
      : [];

  const isRedundant =
    previousPath !== null && redundantList.some((href) => normalizePath(href) === previousPath);

  if ((hideIfUnavailable && !canGoBack) || isRedundant) {
    return null;
  }

  return (
    <Button
      className={cn('mb-4 -ml-2 text-muted-foreground hover:text-foreground gap-1.5', className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;

        if (canGoBack) {
          router.back();
        } else {
          router.push(fallbackHref);
        }
      }}
      size="sm"
      variant="ghost"
      {...props}
    >
      <FontAwesomeIcon icon={faArrowLeft} />
      <span>{label}</span>
    </Button>
  );
}
