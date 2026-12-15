// src/components/NavigationHistoryProvider.tsx
'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

type NavigationHistoryContextValue = {
  canGoBack: boolean;
  /** The exact pathname that `router.back()` will navigate to, if available */
  previousPath: string | null;
};

const NavigationHistoryContext = createContext<NavigationHistoryContextValue>({
  canGoBack: false,
  previousPath: null,
});

const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

export function NavigationHistoryProvider({ children }: { children: React.ReactNode }) {
  const rawPathname = usePathname();
  const pathname = normalizePath(rawPathname);
  const [stack, setStack] = useState<string[]>([pathname]);
  const lastPathRef = useRef(pathname);

  useEffect(() => {
    if (pathname === lastPathRef.current) return;
    lastPathRef.current = pathname;

    setStack((prev) => {
      // If the user hit browser back to the previous entry, pop the stack
      if (prev.length >= 2 && prev[prev.length - 2] === pathname) {
        return prev.slice(0, -1);
      }
      return [...prev, pathname];
    });
  }, [pathname]);

  const previousPath = stack.length >= 2 ? stack[stack.length - 2] : null;

  return (
    <NavigationHistoryContext.Provider
      value={{
        canGoBack: previousPath !== null,
        previousPath,
      }}
    >
      {children}
    </NavigationHistoryContext.Provider>
  );
}

export const useNavigationHistory = () => useContext(NavigationHistoryContext);
