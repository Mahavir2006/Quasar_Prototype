'use client';

import { useEffect, useRef, useState, forwardRef, HTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  value: number | string;
  label?: string;
  prefix?: string;
  suffix?: string;
  animate?: boolean;
  duration?: number;
  decimals?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  trend?: { value: number; label: string; positive?: boolean };
}

const sizeStyles = {
  sm: { value: 'text-2xl', label: 'text-xs' },
  md: { value: 'text-4xl', label: 'text-sm' },
  lg: { value: 'text-5xl', label: 'text-base' },
  xl: { value: 'text-7xl', label: 'text-lg' },
};

export const Stat = forwardRef<HTMLDivElement, StatProps>(
  (
    {
      value,
      label,
      prefix = '',
      suffix = '',
      animate = true,
      duration = 1.5,
      decimals = 0,
      className,
      size = 'md',
      trend,
      children,
      ...props
    },
    ref
  ) => {
    const [displayValue, setDisplayValue] = useState(0);
    const [hasAnimated, setHasAnimated] = useState(false);
    const elementRef = useRef<HTMLDivElement>(null);
    const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[,%]/g, '')) : value;

    useEffect(() => {
      if (!animate) {
        setDisplayValue(numericValue);
        return;
      }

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
              }
            };
            requestAnimationFrame(animate);
          }
        },
        { threshold: 0.5 }
      );

      if (elementRef.current) observer.observe(elementRef.current);
      return () => observer.disconnect();
    }, [animate, duration, numericValue, hasAnimated]);

    const formattedValue = displayValue.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    const sizes = sizeStyles[size];

    return (
      <div ref={elementRef} className={twMerge(clsx('font-sans', className))} {...props}>
        <div className="flex items-baseline gap-2">
          <span className={twMerge(clsx('font-mono tabular-nums font-semibold ink-1', sizes.value))}>
            {prefix}{formattedValue}{suffix}
          </span>
          {trend && (
            <span className={twMerge(clsx('flex items-center gap-1 font-mono text-xs', trend.positive ? 'text-ok' : 'text-block'))}>
              {trend.positive ? '▲' : '▼'} {trend.value.toFixed(1)}%
              <span className="text-ink-3">({trend.label})</span>
            </span>
          )}
        </div>
        {label && <p className={twMerge(clsx('mt-1 ink-2', sizes.label))}>{label}</p>}
        {children}
      </div>
    );
  }
);

Stat.displayName = 'Stat';

export interface OdometerProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  label?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Odometer = forwardRef<HTMLDivElement, OdometerProps>(
  (
    {
      value,
      label,
      prefix = '',
      suffix = '',
      decimals = 0,
      duration = 0.8,
      className,
      size = 'md',
      ...props
    },
    ref
  ) => {
    const [displayValue, setDisplayValue] = useState(0);
    const [hasAnimated, setHasAnimated] = useState(false);
    const elementRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            const startTime = performance.now();
            const animate = (currentTime: number) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / (duration * 1000), 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setDisplayValue(Math.floor(value * eased));
              if (progress < 1) {
                requestAnimationFrame(animate);
              } else {
                setDisplayValue(value);
              }
            };
            requestAnimationFrame(animate);
          }
        },
        { threshold: 0.3 }
      );

      if (elementRef.current) observer.observe(elementRef.current);
      return () => observer.disconnect();
    }, [value, duration, hasAnimated]);

    const formattedValue = displayValue.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    const sizes = { sm: 'text-3xl', md: 'text-5xl', lg: 'text-7xl' };

    return (
      <div ref={elementRef} className={twMerge(clsx('font-sans', className))} {...props}>
        <div className="flex items-baseline gap-2">
          <span className={twMerge(clsx('font-mono tabular-nums font-semibold ink-1', sizes[size]))}>
            {prefix}{formattedValue}{suffix}
          </span>
        </div>
        {label && <p className="mt-1 text-sm ink-2">{label}</p>}
      </div>
    );
  }
);

Odometer.displayName = 'Odometer';