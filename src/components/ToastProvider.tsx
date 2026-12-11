'use client';

import { Toast as ToastPrimitive } from 'radix-ui';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type ToastMessage = {
  description: string;
  id: string;
  title: string;
};

type ToastOptions = Omit<ToastMessage, 'id'>;

const ToastContext = createContext<((options: ToastOptions) => void) | null>(null);

/** Provides Radix toasts through a viewport fixed to the top-right corner. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const showToast = useCallback((options: ToastOptions) => {
    setMessages((current) => [...current, { ...options, id: crypto.randomUUID() }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);

  return (
    <ToastPrimitive.Provider duration={6000} swipeDirection="right">
      <ToastContext.Provider value={showToast}>
        {children}
        {messages.map((message) => (
          <ToastPrimitive.Root
            key={message.id}
            className="flex w-full items-start justify-between gap-4 rounded-lg border border-destructive/40 bg-background p-4 text-foreground shadow-lg"
            onOpenChange={(open) => !open && dismissToast(message.id)}
            open
            type="foreground"
          >
            <div className="space-y-1">
              <ToastPrimitive.Title className="text-sm font-semibold">
                {message.title}
              </ToastPrimitive.Title>
              <ToastPrimitive.Description className="text-sm text-muted-foreground">
                {message.description}
              </ToastPrimitive.Description>
            </div>
            <ToastPrimitive.Close
              aria-label="Close notification"
              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <span aria-hidden="true">×</span>
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed right-4 top-4 z-[100] flex max-h-screen w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none" />
      </ToastContext.Provider>
    </ToastPrimitive.Provider>
  );
}

/** Adds a toast to the shared Radix toast viewport. */
export function useToast(): (options: ToastOptions) => void {
  const showToast = useContext(ToastContext);
  if (!showToast) {
    throw new Error('useToast must be used within ToastProvider.');
  }
  return showToast;
}
