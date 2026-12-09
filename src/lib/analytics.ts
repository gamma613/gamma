export type AnalyticsEventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

let currentUserId: string | null = null;

export function setAnalyticsUserId(userId: string | null) {
  currentUserId = userId;

  if (typeof window === 'undefined' || !window.gtag) return;

  // Sets GA4's native cross-session User-ID property (null clears it on logout)
  window.gtag('set', { user_id: userId });
}

export function trackEvent(name: string, params: AnalyticsEventParams = {}) {
  if (typeof window === 'undefined' || !window.gtag) return;

  window.gtag('event', name, {
    ...(currentUserId ? { user_id: currentUserId } : {}),
    ...params,
  });
}
