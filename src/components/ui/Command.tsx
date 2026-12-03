'use client';

import React, { forwardRef, useState, useRef, useEffect, useMemo, ReactNode, HTMLAttributes, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Search, Key, Keyboard, ArrowRight, Check } from 'lucide-react';

export interface CommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: ReactNode;
  placeholder?: string;
  className?: string;
}

export interface CommandInputProps extends HTMLAttributes<HTMLInputElement> {
  className?: string;
}

export interface CommandListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading?: string;
  children: ReactNode;
  className?: string;
}

export interface CommandItemProps extends HTMLAttributes<HTMLButtonElement> {
  value: string;
  shortcut?: string;
  icon?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export interface CommandSeparatorProps extends HTMLAttributes<HTMLHRElement> {
  className?: string;
}

export interface CommandShortcutProps {
  keys: string[];
  className?: string;
}

function useCommand() {
  const [filter, setFilter] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const itemsRef = useRef<HTMLButtonElement[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    if (!filter) return itemsRef.current;
    return itemsRef.current.filter(item => {
      const text = item.textContent?.toLowerCase() || '';
      return text.includes(filter.toLowerCase());
    });
  }, [filter]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filteredItems.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        filteredItems[selectedIndex]?.click();
        break;
      case 'Escape':
        e.preventDefault();
        break;
    }
  };

  const registerItem = (index: number, element: HTMLButtonElement | null) => {
    if (element) itemsRef.current[index] = element;
    else delete itemsRef.current[index];
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return {
    filter,
    setFilter,
    selectedIndex,
    setSelectedIndex,
    filteredItems,
    listRef,
    handleKeyDown,
    registerItem,
  };
}

const CommandContext = createContext<ReturnType<typeof useCommand> | null>(null);

export function CommandProvider({ children, open, onOpenChange, placeholder = 'Search...', className }: CommandProps) {
  const context = useCommand();

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const portalContent = (
    <CommandContext.Provider value={context}>
      <motion.div
        className="fixed inset-0 z-[299] flex items-start justify-center pt-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => onOpenChange(false)}
      >
        <motion.div
          className={twMerge(clsx('w-full max-w-2xl bg-bg-0 border-hairline rounded-xl shadow-2xl overflow-hidden', className))}
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={e => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative p-4 border-b border-line">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-3" aria-hidden="true" />
              <input
                type="text"
                placeholder={placeholder}
                value={context.filter}
                onChange={e => context.setFilter(e.target.value)}
                onKeyDown={context.handleKeyDown}
                className="w-full pl-10 pr-10 py-2.5 bg-bg-2 border-hairline rounded-lg text-ink-1 placeholder-ink-3 text-body focus:outline-none focus:border-ember-500 focus:ring-1 focus:ring-ember-500"
                autoFocus
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-bg-3 border-hairline rounded text-[10px] font-mono text-ink-3">
                ⌘K
              </kbd>
            </div>
          </div>
          <motion.div
            ref={context.listRef}
            className="max-h-[60vh] overflow-y-auto p-2"
            role="listbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </CommandContext.Provider>
  );

  return createPortal(portalContent, document.body);
}

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={twMerge(clsx('w-full pl-10 pr-10 py-2.5 bg-bg-2 border-hairline rounded-lg text-ink-1 placeholder-ink-3 text-body focus:outline-none focus:border-ember-500 focus:ring-1 focus:ring-ember-500', className))}
      {...props}
    />
  )
);
CommandInput.displayName = 'CommandInput';

export const CommandList = forwardRef<HTMLDivElement, CommandListProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx('max-h-[60vh] overflow-y-auto p-2', className))} role="listbox" {...props}>
      {children}
    </div>
  )
);
CommandList.displayName = 'CommandList';

export const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ heading, children, className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx(className))} {...props}>
      {heading && <p className="px-3 py-2 text-[11px] font-mono uppercase tracking-[0.08em] text-ink-3">{heading}</p>}
      <div role="group">{children}</div>
    </div>
  )
);
CommandGroup.displayName = 'CommandGroup';

export const CommandItem = forwardRef<HTMLButtonElement, CommandItemProps>(
  ({ value, shortcut, icon, children, disabled, className, onClick, ...props }, ref) => {
    const context = useContext(CommandContext);
    const indexRef = useRef(0);
    const innerRef = useRef<HTMLButtonElement | null>(null);
    const isSelected = context?.filteredItems[context.selectedIndex] === innerRef.current;

    useEffect(() => {
      if (context && innerRef.current) {
        const index = context.filteredItems.findIndex(item => item === innerRef.current);
        if (index >= 0) indexRef.current = index;
      }
    }, [context, context?.filteredItems, context?.selectedIndex]);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled) {
        onClick?.(e);
      }
    };

    return (
      <button
        ref={(el) => {
          innerRef.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
          context?.registerItem(indexRef.current, el);
        }}
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleClick}
        className={twMerge(clsx(
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-body text-ink-1',
          'hover:bg-bg-2 focus:bg-bg-2',
          'data-[selected]:bg-bg-2 data-[selected]:text-ink-1',
          disabled && 'opacity-40 cursor-not-allowed',
          className
        ))}
        {...props}
      >
        {icon && <span className="flex-shrink-0 w-5 h-5 text-ink-3">{icon}</span>}
        <span className="flex-1 text-left">{children}</span>
        {shortcut && (
          <kbd className="flex-shrink-0 px-2 py-0.5 bg-bg-3 border-hairline rounded text-[10px] font-mono text-ink-3">
            {shortcut}
          </kbd>
        )}
      </button>
    );
  }
);
CommandItem.displayName = 'CommandItem';

export const CommandSeparator = forwardRef<HTMLHRElement, CommandSeparatorProps>(
  ({ className, ...props }, ref) => (
    <hr ref={ref} className={twMerge(clsx('my-1 border-line', className))} {...props} />
  )
);
CommandSeparator.displayName = 'CommandSeparator';

export const CommandShortcut = ({ keys, className }: CommandShortcutProps) => (
  <kbd className={twMerge(clsx('flex items-center gap-1 px-2 py-0.5 bg-bg-3 border-hairline rounded text-[10px] font-mono text-ink-3', className))}>
    {keys.map((key, i) => (
      <span key={i}>{key}</span>
    ))}
  </kbd>
);

export { CommandProvider as Command };