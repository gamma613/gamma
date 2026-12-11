'use client';

import { Button } from '@/components';
import { cn } from '@/lib/utils';
import { authClient } from '@/modules/auth/authClient';
import { useAuthModal } from '@/modules/auth/components/AuthModalProvider';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';

export function ResetPasswordForm({
  token,
  hasInvalidToken,
}: {
  token?: string;
  hasInvalidToken: boolean;
}) {
  const invalidLink = hasInvalidToken || !token;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { openAuthModal } = useAuthModal();
  const router = useRouter();

  const returnToLogin = () => {
    router.push('/');
    openAuthModal('signin');
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError(
        'This password reset link is missing or invalid. Request a new one from the login window.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: resetError } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (resetError) {
        setError(
          resetError.message ?? 'Could not reset your password. Request a new link and try again.'
        );
        return;
      }
      setComplete(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <section className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <h1 className="mb-2 text-xl font-semibold">Reset your password</h1>
        {complete ? (
          <div className="space-y-4">
            <p className="text-sm text-zinc-300">
              Your password has been reset. You can now log in with your new password.
            </p>
            <Button
              type="button"
              size="lg"
              className="w-full font-semibold cursor-pointer"
              onClick={returnToLogin}
            >
              Back to log in
            </Button>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm text-zinc-400">
              {invalidLink
                ? 'This reset link is invalid or has expired. Request a new link from the login window.'
                : 'Choose a new password for your account.'}
            </p>
            {!invalidLink && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1 block text-xs font-medium text-zinc-400"
                  >
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={cn(
                      'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-zinc-600 focus:outline-none',
                      // Keep controls at 16px to prevent iOS Safari focus zoom.
                      'text-base'
                    )}
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-password"
                    className="mb-1 block text-xs font-medium text-zinc-400"
                  >
                    Confirm new password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className={cn(
                      'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-zinc-600 focus:outline-none',
                      // Keep controls at 16px to prevent iOS Safari focus zoom.
                      'text-base'
                    )}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-xs text-red-400">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  size="lg"
                  className="w-full font-semibold cursor-pointer"
                >
                  {isSubmitting ? 'Please wait…' : 'Update password'}
                </Button>
              </form>
            )}
            <button
              type="button"
              onClick={returnToLogin}
              className="mt-4 block w-full text-center text-sm text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              Back to log in or register
            </button>
          </>
        )}
      </section>
    </div>
  );
}
