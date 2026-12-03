'use client';

import React from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface WordRevealProps {
  words: string[];
  className?: string;
  stagger?: number;
  delay?: number;
}

export function WordReveal({ words, className, stagger = 0.08, delay = 0 }: WordRevealProps) {
  return (
    <div className={twMerge(clsx(className))} aria-live="polite">
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
          style={{ display: 'inline-block', marginRight: '0.25em' }}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}

export function ScrambleText({ text, className, speed = 30 }: { text: string; className?: string; speed?: number }) {
  const [displayText, setDisplayText] = React.useState('');
  const [resolved, setResolved] = React.useState(false);

  React.useEffect(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let iterations = 0;
    const maxIterations = text.length + 5;

    const interval = setInterval(() => {
      if (iterations >= maxIterations) {
        setDisplayText(text);
        setResolved(true);
        clearInterval(interval);
        return;
      }

      setDisplayText(
        text
          .split('')
          .map((c, i) => (i < iterations ? text[i] : chars[Math.floor(Math.random() * chars.length)]))
          .join('')
      );
      iterations++;
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <span className={twMerge(clsx('font-mono', className))}>{displayText}</span>;
}