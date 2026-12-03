'use client';

import { motion, AnimatePresence } from 'motion/react';
import { ReactNode } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface PageTransitionProps {
  children: ReactNode;
  persona: string;
  className?: string;
}

export function PageTransition({ children, persona, className }: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={persona}
        className={twMerge(clsx('flex-1 flex flex-col', className))}
        initial={{ opacity: 0, x: 20, filter: 'blur(8px)' }}
        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function CurtainTransition({ isTransitioning, onComplete, children }: { isTransitioning: boolean; onComplete: () => void; children: ReactNode }) {
  return (
    <>
      {children}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="fixed inset-0 z-[999] flex"
            initial={{}}
            animate={{
              left: ['0%', '100%'],
              right: ['100%', '0%'],
            }}
            exit={{}}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={onComplete}
          >
            <motion.div
              className="w-full bg-bg-0"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.div
              className="w-px bg-ember-500"
              initial={{ left: '0%' }}
              animate={{ left: '100%' }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function SharedLayoutTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      layoutId="shared-content"
      className="flex-1"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {children}
    </motion.div>
  );
}