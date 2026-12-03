'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Search, Bell, Shield, Users, Sun, Moon } from 'lucide-react';
import { useUIStore } from '@/store';
import { useTheme } from '@/app/providers';
import { Tooltip } from '@/components/ui/Tooltip';

interface TopBarProps {
  persona: string;
  onMenuClick: () => void;
  onCommandClick: () => void;
}

export function TopBar({ persona, onMenuClick, onCommandClick }: TopBarProps) {
  const { notifications, prototypeDisclosureOpen, togglePrototypeDisclosure } = useUIStore();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-line bg-bg-0/80 backdrop-blur-sm sticky top-0 z-[30]">
      <div className="flex items-center gap-4">
        <motion.button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
          whileTap={{ scale: 0.9 }}
          aria-label="Toggle sidebar"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </motion.button>

        <motion.button
          onClick={onCommandClick}
          className="flex items-center gap-2 px-4 py-2 bg-bg-1 border-hairline rounded-lg text-body text-ink-2 placeholder-ink-3 w-full max-w-md"
          whileTap={{ scale: 0.98 }}
          aria-label="Open command palette (⌘K)"
        >
          <Search className="w-4 h-4 text-ink-3" />
          <span>Search…</span>
          <kbd className="ml-auto px-2 py-0.5 bg-bg-2 border-hairline rounded text-[10px] font-mono text-ink-3">⌘K</kbd>
        </motion.button>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-bg-1 border-hairline rounded-lg text-small font-mono text-ink-2">
          <Shield className="w-4 h-4 text-ember-500" />
          VPPCOE&VA · Batch 2027
        </div>

        <Tooltip content="Notifications" side="bottom">
          <motion.button
            className="relative p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
            whileTap={{ scale: 0.9 }}
            aria-label={`Notifications (${notifications.length})`}
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <motion.span
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-block text-[10px] font-mono flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {notifications.length > 9 ? '9+' : notifications.length}
              </motion.span>
            )}
          </motion.button>
        </Tooltip>

        <Tooltip content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} side="bottom">
          <motion.button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
            whileTap={{ scale: 0.9 }}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'light'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>
        </Tooltip>

        <Tooltip content="Prototype disclosure" side="bottom">
          <motion.button
            onClick={togglePrototypeDisclosure}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-1 border-hairline rounded-lg text-[11px] font-mono text-ember-500"
            whileTap={{ scale: 0.98 }}
            aria-label="Prototype disclosure"
            aria-expanded={prototypeDisclosureOpen}
          >
            <Shield className="w-3 h-3" />
            <span>Prototype</span>
          </motion.button>
        </Tooltip>

        <div className="relative">
          <motion.button
            className="flex items-center gap-2 p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
            whileTap={{ scale: 0.95 }}
            aria-label="User menu"
          >
            <div className="w-8 h-8 rounded-full bg-ember-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-ember-500" />
            </div>
          </motion.button>
        </div>
      </div>
    </header>
  );
}