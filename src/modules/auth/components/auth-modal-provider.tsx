'use client';

import { setAnalyticsUserId } from '@/lib/analytics';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useSession } from '../auth-client';
import { AuthModal, type AuthMode } from './auth-modal';

export interface AuthModalContextValue {
  openAuthModal: (defaultMode?: AuthMode) => void;
  closeAuthModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [defaultMode, setDefaultMode] = useState<AuthMode>('signin');

  // Keep analytics user id in sync
  const { data: session } = useSession();
  useEffect(() => {
    setAnalyticsUserId(session?.user?.id ?? null);
  }, [session?.user?.id]);

  const openAuthModal = useCallback((mode: AuthMode = 'signin') => {
    setDefaultMode(mode);
    setOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(() => ({ openAuthModal, closeAuthModal }), [openAuthModal, closeAuthModal]);

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <AuthModal open={open} onOpenChange={setOpen} defaultMode={defaultMode} />
    </AuthModalContext.Provider>
  );
}

export function useAuthModal(): AuthModalContextValue {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    throw new Error('useAuthModal must be used within an AuthModalProvider');
  }
  return ctx;
}
