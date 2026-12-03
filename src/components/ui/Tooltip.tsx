'use client';

import React, { forwardRef, useState, useRef, useEffect, ReactNode, HTMLAttributes } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  delay?: number;
  className?: string;
}

export interface TooltipTriggerProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

export interface TooltipContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

const sidePositions = {
  top: { x: 0, y: -8 },
  bottom: { x: 0, y: 8 },
  left: { x: -8, y: 0 },
  right: { x: 8, y: 0 },
};

const sideOrigins = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

export function Tooltip({ content, children, side = 'top', align = 'center', delay = 200, className }: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(true), delay);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const childWithProps = React.Children.only(children) as React.ReactElement<Record<string, unknown>>;
  const enhancedChild = React.cloneElement(childWithProps, {
    ref: triggerRef,
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
  });

  return (
    <>
      {enhancedChild}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={contentRef}
            className={twMerge(clsx(
              'fixed z-[499] px-3 py-2 bg-bg-3 border-hairline rounded-lg text-body ink-1',
              'whitespace-nowrap pointer-events-none',
              className
            ))}
            initial={{ opacity: 0, ...sidePositions[side], scale: 0.95 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, ...sidePositions[side], scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: sideOrigins[side],
            }}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export const TooltipTrigger = forwardRef<HTMLSpanElement, TooltipTriggerProps>(
  ({ children, ...props }, ref) => (
    <span ref={ref} {...props}>{children}</span>
  )
);
TooltipTrigger.displayName = 'TooltipTrigger';

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx(className))} {...props}>{children}</div>
  )
);
TooltipContent.displayName = 'TooltipContent';