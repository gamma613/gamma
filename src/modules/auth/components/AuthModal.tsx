'use client';

import { Button } from '@/components';
import { cn } from '@/lib/utils';
import * as Dialog from '@radix-ui/react-dialog';
import { useState, type SubmitEvent } from 'react';
import { authClient, signIn, signUp } from '../authClient';

export type AuthMode = 'signin' | 'signup';
type ModalMode = AuthMode | 'reset-request';

export interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: AuthMode;
}

export function AuthModal({ open, onOpenChange, defaultMode = 'signin' }: AuthModalProps) {
  const [mode, setMode] = useState<ModalMode>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetRequested, setResetRequested] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [needsVerificationResend, setNeedsVerificationResend] = useState(false);
  const [verificationResent, setVerificationResent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = (nextMode: ModalMode) => {
    setMode(nextMode);
    setError(null);
    setResetRequested(false);
    setVerificationPending(false);
    setNeedsVerificationResend(false);
    setVerificationResent(false);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'reset-request') {
        const { error: resetError } = await authClient.requestPasswordReset({
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) {
          setError(resetError.message ?? 'Could not send a password reset email.');
          return;
        }
        setResetRequested(true);
        return;
      } else if (mode === 'signup') {
        const { error: signUpError } = await signUp.email({
          email,
          password,
          name: name.trim(),
        });
        if (signUpError) {
          setError(signUpError.message ?? 'Could not create account.');
          return;
        }
        setVerificationPending(true);
        return;
      } else {
        const { error: signInError } = await signIn.email({
          email,
          password,
        });
        if (signInError) {
          const isUnverified =
            signInError.code === 'EMAIL_NOT_VERIFIED' ||
            signInError.status === 403 ||
            signInError.message?.toLowerCase().includes('verify');
          setNeedsVerificationResend(Boolean(isUnverified));
          setError(signInError.message ?? 'Invalid email or password.');
          return;
        }
      }

      setName('');
      setEmail('');
      setPassword('');
      onOpenChange(false);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitleByMode = {
    signin: 'Returning user',
    signup: 'Create an account',
    'reset-request': 'Reset your password',
  } as const;

  const submitLabelByMode = {
    signin: 'Log in',
    signup: 'Create account',
    'reset-request': 'Send reset link',
  } as const;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-2xl focus:outline-none"
        >
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">{modalTitleByMode[mode]}</Dialog.Title>
            <Dialog.Close
              aria-label="Close authentication modal"
              className="rounded-md px-2 py-1 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              ✕
            </Dialog.Close>
          </div>

          {mode !== 'reset-request' && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-5 grid grid-cols-2 rounded-lg bg-zinc-900 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => resetForm('signin')}
                className={`rounded-md py-1.5 text-sm font-medium transition ${
                  mode === 'signin'
                    ? 'bg-zinc-800 text-white shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => resetForm('signup')}
                className={`rounded-md py-1.5 text-sm font-medium transition ${
                  mode === 'signup'
                    ? 'bg-zinc-800 text-white shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Register
              </button>
            </div>
          )}

          {verificationPending ? (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300" role="status">
                Account created! We’ve sent a verification link to{' '}
                <span className="font-medium text-zinc-100">{email}</span>. Please verify your email
                before logging in.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={async () => {
                    setVerificationResent(false);
                    await authClient.sendVerificationEmail({
                      email,
                      callbackURL: window.location.href,
                    });
                    setVerificationResent(true);
                  }}
                  className="text-sm text-zinc-300 underline underline-offset-4 hover:text-white"
                >
                  Resend verification email
                </button>
                <button
                  type="button"
                  onClick={() => resetForm('signin')}
                  className="text-sm text-zinc-300 underline underline-offset-4 hover:text-white"
                >
                  Back to log in
                </button>
              </div>
              {verificationResent ? (
                <p className="text-xs text-zinc-400" role="status">
                  Verification email sent.
                </p>
              ) : null}
            </div>
          ) : null}

          {!verificationPending && resetRequested ? (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300" role="status">
                If an account exists for <span className="font-medium text-zinc-100">{email}</span>,
                you’ll receive an email with a link to reset your password.
              </p>
              <button
                type="button"
                onClick={() => resetForm('signin')}
                className="text-sm text-zinc-300 underline underline-offset-4 hover:text-white"
              >
                Back to log in
              </button>
            </div>
          ) : null}

          {!verificationPending && !resetRequested ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-xs font-medium text-zinc-400"
                  >
                    Display name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className={cn(
                      'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none',
                      // Keep controls at 16px to prevent iOS Safari focus zoom.
                      'text-base'
                    )}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-xs font-medium text-zinc-400"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={cn(
                    'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none',
                    // Keep controls at 16px to prevent iOS Safari focus zoom.
                    'text-base'
                  )}
                />
              </div>

              {mode !== 'reset-request' && (
                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1 block text-xs font-medium text-zinc-400"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={cn(
                      'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none',
                      // Keep controls at 16px to prevent iOS Safari focus zoom.
                      'text-base'
                    )}
                  />
                </div>
              )}

              {error && (
                <div className="space-y-2">
                  <p role="alert" className="text-xs text-red-400">
                    {error}
                  </p>
                  {needsVerificationResend && email ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setVerificationResent(false);
                        await authClient.sendVerificationEmail({
                          email,
                          callbackURL: window.location.href,
                        });
                        setVerificationResent(true);
                      }}
                      className="text-xs text-zinc-300 underline underline-offset-4 hover:text-white"
                    >
                      Resend verification email
                    </button>
                  ) : null}
                  {verificationResent ? (
                    <p className="text-xs text-zinc-400" role="status">
                      Verification email sent.
                    </p>
                  ) : null}
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                size="lg"
                className="w-full font-semibold"
              >
                {isSubmitting ? 'Please wait…' : submitLabelByMode[mode]}
              </Button>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => resetForm('reset-request')}
                  className="block w-full text-center text-sm text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Forgot your password?
                </button>
              )}
              {mode === 'reset-request' && (
                <div className="text-center text-sm text-zinc-400">
                  <button
                    type="button"
                    onClick={() => resetForm('signin')}
                    className="hover:text-zinc-200 cursor-pointer"
                  >
                    Back to log in
                  </button>
                  <span className="px-2">·</span>
                  <button
                    type="button"
                    onClick={() => resetForm('signup')}
                    className="hover:text-zinc-200 cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              )}
            </form>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
