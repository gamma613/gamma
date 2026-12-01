'use client';

import { useSession } from '@/modules/auth/auth-client';
import { useAuthModal } from '@/modules/auth/components/auth-modal-provider';
import { useCallback } from 'react';

export function useLoggedInAction<Args extends unknown[], Result>(
  action: (...args: Args) => Result
) {
  const { data: session, isPending } = useSession();
  const { openAuthModal } = useAuthModal();

  return useCallback(
    (...args: Args): Result | undefined => {
      if (isPending) return undefined;
      if (!session?.user) {
        openAuthModal('signin');
        return undefined;
      }
      return action(...args);
    },
    [action, isPending, openAuthModal, session?.user]
  );
}
