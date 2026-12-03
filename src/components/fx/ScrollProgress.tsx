'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function ScrollProgress({ className, color = 'var(--color-ember-500)', height = 3 }: { className?: string; color?: string; height?: number }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollProgress = docHeight > 0 ? scrollTop / docHeight : 0;
      setProgress(scrollProgress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.div
      className={twMerge(clsx('fixed top-0 left-0 z-[99] w-full pointer-events-none', className))}
      style={{ height, backgroundColor: color, transformOrigin: 'left center' }}
      animate={{ scaleX: progress }}
      transition={{ duration: 0.1, ease: 'linear' }}
      aria-hidden="true"
    />
  );
}