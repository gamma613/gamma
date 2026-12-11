'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSession } from './authClient';
import { userIsAdmin, type AuthSession } from './utils/userIsAdmin';

type AuthUser = AuthSession['user'] & {
  isAdmin: () => boolean;
};

type AuthContextValue = {
  session: AuthSession | null;
  user: AuthUser | null;
  isPending: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = useSession();
  const user = useMemo<AuthUser | null>(
    () => (data ? { ...data.user, isAdmin: () => userIsAdmin(data) } : null),
    [data]
  );
  const value = useMemo<AuthContextValue>(
    () => ({ session: data, user, isPending }),
    [data, isPending, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
