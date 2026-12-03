'use client';

import { forwardRef, useEffect, ReactNode, HTMLAttributes } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { X } from 'lucide-react';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  title?: string;
  description?: string;
  className?: string;
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export interface DialogTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
  className?: string;
}

export interface DialogDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
  className?: string;
}

export interface DialogCloseProps extends HTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  className?: string;
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

export function Dialog({ open, onOpenChange, children, size = 'md', title, description, className }: DialogProps) {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onOpenChange(false);
  };

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <>
      <motion.div
        className="fixed inset-0 bg-black/60 z-[299] backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <motion.div
        className={twMerge(clsx(
          'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[300] w-full max-w-[90vw] bg-bg-0 border-hairline rounded-xl shadow-2xl',
          sizeStyles[size]
        ), className)}
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'dialog-title' : undefined}
        aria-describedby={description ? 'dialog-description' : undefined}
      >
        {(title || description) && (
          <div className="flex items-start justify-between p-6 border-b border-line">
            <div>
              {title && <h2 id="dialog-title" className="text-h3 font-semibold ink-1">{title}</h2>}
              {description && <p id="dialog-description" className="text-body ink-2 mt-1">{description}</p>}
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </motion.div>
    </>,
    document.body
  );
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx(className))} {...props}>{children}</div>
  )
);
DialogContent.displayName = 'DialogContent';

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx('mb-4', className))} {...props}>{children}</div>
  )
);
DialogHeader.displayName = 'DialogHeader';

export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={twMerge(clsx('text-h2 font-semibold ink-1', className))} {...props}>{children}</h3>
  )
);
DialogTitle.displayName = 'DialogTitle';

export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  ({ children, className, ...props }, ref) => (
    <p ref={ref} className={twMerge(clsx('text-body ink-2 mt-1', className))} {...props}>{children}</p>
  )
);
DialogDescription.displayName = 'DialogDescription';

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  ({ children, className, ...props }, ref) => (
    <button
      ref={ref}
      className={twMerge(clsx('p-1 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500', className))}
      {...props}
    >
      {children || <X className="w-5 h-5" />}
    </button>
  )
);
DialogClose.displayName = 'DialogClose';