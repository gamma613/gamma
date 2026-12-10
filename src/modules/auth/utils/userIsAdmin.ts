import type { auth } from '@/lib/auth';

export type AuthSession = typeof auth.$Infer.Session;

export function userIsAdmin(session: AuthSession | null | undefined): boolean {
  return session?.user.roles.includes('admin') ?? false;
}
