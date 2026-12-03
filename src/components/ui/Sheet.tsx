'use client';

import { forwardRef, useEffect, ReactNode, HTMLAttributes } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { X } from 'lucide-react';

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  side?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  title?: string;
  description?: string;
  className?: string;
}

export interface SheetContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export interface SheetHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export interface SheetTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
  className?: string;
}

export interface SheetDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
  className?: string;
}

export interface SheetCloseProps extends HTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  className?: string;
}

const sideStyles = {
  left: 'left-0',
  right: 'right-0',
  top: 'top-0',
  bottom: 'bottom-0',
};

const sizeStyles = {
  sm: 'w-72',
  md: 'w-96',
  lg: 'w-[32rem]',
  xl: 'w-[40rem]',
  full: 'w-full max-w-full',
};

const sideAnimations = {
  left: { initial: { x: -320 }, animate: { x: 0 }, exit: { x: -320 } },
  right: { initial: { x: 320 }, animate: { x: 0 }, exit: { x: 320 } },
  top: { initial: { y: -320 }, animate: { y: 0 }, exit: { y: -320 } },
  bottom: { initial: { y: 320 }, animate: { y: 0 }, exit: { y: 320 } },
};

export function Sheet({ open, onOpenChange, children, side = 'right', size = 'lg', title, description, className }: SheetProps) {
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

  const animation = sideAnimations[side];

  return createPortal(
    <>
      <motion.div
        className="fixed inset-0 bg-black/50 z-[199] backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <motion.div
        className={twMerge(clsx(
          'fixed z-[200] flex flex-col bg-bg-0 border-hairline',
          side === 'left' || side === 'right' ? 'h-full' : 'w-full',
          sideStyles[side],
          sizeStyles[size]
        ), className)}
        initial={animation.initial}
        animate={animation.animate}
        exit={animation.exit}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'sheet-title' : undefined}
        aria-describedby={description ? 'sheet-description' : undefined}
      >
        {(title || description) && (
          <div className="flex items-start justify-between p-6 border-b border-line">
            <div>
              {title && <h2 id="sheet-title" className="text-h3 font-semibold ink-1">{title}</h2>}
              {description && <p id="sheet-description" className="text-body ink-2 mt-1">{description}</p>}
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
              aria-label="Close sheet"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </motion.div>
    </>,
    document.body
  );
}

export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx(className))} {...props}>{children}</div>
  )
);
SheetContent.displayName = 'SheetContent';

export const SheetHeader = forwardRef<HTMLDivElement, SheetHeaderProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx('mb-6', className))} {...props}>{children}</div>
  )
);
SheetHeader.displayName = 'SheetHeader';

export const SheetTitle = forwardRef<HTMLHeadingElement, SheetTitleProps>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={twMerge(clsx('text-h2 font-semibold ink-1', className))} {...props}>{children}</h3>
  )
);
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = forwardRef<HTMLParagraphElement, SheetDescriptionProps>(
  ({ children, className, ...props }, ref) => (
    <p ref={ref} className={twMerge(clsx('text-body ink-2 mt-1', className))} {...props}>{children}</p>
  )
);
SheetDescription.displayName = 'SheetDescription';

export const SheetClose = forwardRef<HTMLButtonElement, SheetCloseProps>(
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
SheetClose.displayName = 'SheetClose';