'use client';

import React from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface FlipWordsProps {
  words: string[];
  className?: string;
  duration?: number;
  interval?: number;
}

export function FlipWords({ words, className, duration = 0.5, interval = 2 }: FlipWordsProps) {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setIndex(i => (i + 1) % words.length);
    }, interval * 1000);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className={twMerge(clsx('inline-block relative', className))} aria-live="polite">
      <motion.span
        key={index}
        initial={{ opacity: 0, y: 20, rotateX: -90 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, y: -20, rotateX: 90 }}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        className="inline-block"
      >
        {words[index]}
      </motion.span>
    </span>
  );
}