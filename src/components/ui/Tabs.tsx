'use client';

import React, { forwardRef, useState, useRef, useEffect, useCallback, HTMLAttributes } from 'react';
import { motion, AnimatePresence, HTMLMotionProps } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  children: React.ReactNode;
  variant?: 'default' | 'glide';
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export interface TabsTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface TabsContentProps extends HTMLMotionProps<'div'> {
  value: string;
  children: React.ReactNode;
}

const TabsContext = React.createContext<{
  value: string;
  onChange: (value: string) => void;
  variant: string;
  triggerRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  registerTrigger: (value: string, ref: HTMLButtonElement | null) => void;
} | null>(null);

export function TabsProvider({ children, value, defaultValue, onChange, variant = 'glide' }: TabsProps) {
  const [activeValue, setActiveValue] = useState(value || defaultValue || '');
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (value !== undefined) {
      setActiveValue(value);
    } else if (defaultValue) {
      setActiveValue(defaultValue);
    }
  }, [value, defaultValue]);

  const registerTrigger = useCallback((triggerValue: string, ref: HTMLButtonElement | null) => {
    if (ref) {
      triggerRefs.current.set(triggerValue, ref);
    } else {
      triggerRefs.current.delete(triggerValue);
    }
  }, []);

  const handleChange = (newValue: string) => {
    if (value === undefined) {
      setActiveValue(newValue);
    }
    onChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value: activeValue, onChange: handleChange, variant, triggerRefs, registerTrigger }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

export const Tabs = Object.assign(TabsProvider, {
  List: forwardRef<HTMLDivElement, TabsListProps>(({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge(clsx('flex gap-1 bg-bg-2 rounded-lg p-1', className))}
      role="tablist"
      {...props}
    >
      {children}
    </div>
  )),
  Trigger: forwardRef<HTMLButtonElement, TabsTriggerProps>(
    ({ value, disabled, icon, children, className, style, ...props }, ref) => {
      const context = React.useContext(TabsContext);
      if (!context) throw new Error('TabsTrigger must be used within Tabs');

      const { value: activeValue, onChange, variant, registerTrigger } = context;
      const isActive = activeValue === value;
      const triggerRef = useRef<HTMLButtonElement | null>(null);

      useEffect(() => {
        registerTrigger(value, triggerRef.current);
        return () => registerTrigger(value, null);
      }, [value, registerTrigger]);

      const handleClick = () => {
        if (!disabled) onChange(value);
      };

      const baseStyles = `
        relative flex items-center gap-2 px-4 py-2 text-sm font-medium font-sans
        rounded-md transition-all duration-200 ease
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0
        disabled:opacity-40 disabled:cursor-not-allowed
        whitespace-nowrap
      `;

      const variantStyles = variant === 'glide'
        ? isActive
          ? 'text-ink-1 bg-bg-0 shadow-sm z-10'
          : 'text-ink-3 hover:text-ink-2 hover:bg-bg-1'
        : isActive
        ? 'text-ember-500 bg-ember-500/10'
        : 'text-ink-3 hover:text-ink-2 hover:bg-bg-2';

      return (
        <button
          ref={(el) => {
            triggerRef.current = el;
            if (typeof ref === 'function') ref(el);
            else if (ref) ref.current = el;
          }}
          role="tab"
          aria-selected={isActive}
          aria-controls={`tabs-content-${value}`}
          id={`tabs-trigger-${value}`}
          className={twMerge(clsx(baseStyles, variantStyles, className))}
          style={style}
          onClick={handleClick}
          disabled={disabled}
          {...props}
        >
          {icon && <span className="flex-shrink-0">{icon}</span>}
          {children}
        </button>
      );
    }
  ),
  Content: forwardRef<HTMLDivElement, TabsContentProps>(
    ({ value, children, className, ...props }, ref) => {
      const context = React.useContext(TabsContext);
      if (!context) throw new Error('TabsContent must be used within Tabs');

      const { value: activeValue } = context;
      const isActive = activeValue === value;

      return (
        <AnimatePresence mode="wait">
          {isActive && (
            <motion.div
              ref={ref}
              role="tabpanel"
              id={`tabs-content-${value}`}
              aria-labelledby={`tabs-trigger-${value}`}
              className={twMerge(clsx('mt-4', className))}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(4px)' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              {...props}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      );
    }
  ),
});

Tabs.List.displayName = 'TabsList';
Tabs.Trigger.displayName = 'TabsTrigger';
Tabs.Content.displayName = 'TabsContent';