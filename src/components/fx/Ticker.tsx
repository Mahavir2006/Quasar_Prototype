'use client';

import React from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TickerProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  onComplete?: () => void;
}

export function Ticker({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1.5,
  className,
  onComplete,
}: TickerProps) {
  const [displayValue, setDisplayValue] = React.useState(0);
  const [hasAnimated, setHasAnimated] = React.useState(false);
  const elementRef = React.useRef<HTMLSpanElement>(null);
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[,%]/g, '')) : value;

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const startTime = performance.now();
          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / (duration * 1000), 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.floor(numericValue * eased));
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setDisplayValue(numericValue);
              onComplete?.();
            }
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [duration, numericValue, hasAnimated, onComplete]);

  const formattedValue = displayValue.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={elementRef} className={twMerge(clsx('font-mono tabular-nums', className))}>
      {prefix}{formattedValue}{suffix}
    </span>
  );
}

export function CountUp({
  start = 0,
  end,
  duration = 1.5,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
  onComplete,
}: {
  start?: number;
  end: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onComplete?: () => void;
}) {
  const [value, setValue] = React.useState(start);
  const [hasAnimated, setHasAnimated] = React.useState(false);
  const elementRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const startTime = performance.now();
          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / (duration * 1000), 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.floor(start + (end - start) * eased));
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setValue(end);
              onComplete?.();
            }
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [duration, start, end, hasAnimated, onComplete]);

  const formattedValue = value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={elementRef} className={twMerge(clsx('font-mono tabular-nums', className))}>
      {prefix}{formattedValue}{suffix}
    </span>
  );
}