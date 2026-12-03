'use client';

import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner';

export const Toaster = () => (
  <SonnerToaster
    position="bottom-right"
    expand={false}
    gap={8}
    offset={24}
    richColors
    theme="dark"
    className="z-[399]"
    toastOptions={{
      className: 'bg-bg-0 border-hairline rounded-lg shadow-xl text-ink-1 font-sans',
    }}
  />
);

interface ToastOptions {
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
  dismissible?: boolean;
}

const toast = {
  success: (message: string, options?: ToastOptions) =>
    sonnerToast.success(message, { ...options, duration: options?.duration ?? 4000 }),
  error: (message: string, options?: ToastOptions) =>
    sonnerToast.error(message, { ...options, duration: options?.duration ?? 6000 }),
  warning: (message: string, options?: ToastOptions) =>
    sonnerToast.warning(message, { ...options, duration: options?.duration ?? 5000 }),
  info: (message: string, options?: ToastOptions) =>
    sonnerToast.info(message, { ...options, duration: options?.duration ?? 4000 }),
  loading: (message: string, options?: ToastOptions) =>
    sonnerToast.loading(message, { ...options }),
  promise: <T,>(
    promise: Promise<T>,
    messages: { loading: string; success: string | ((data: T) => string); error: string | ((error: Error) => string) }
  ) => sonnerToast.promise(promise, messages),
  dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
  remove: (toastId?: string | number) => sonnerToast.dismiss(toastId),
};

export { toast };
