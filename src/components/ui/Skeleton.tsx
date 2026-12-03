'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
  className?: string;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      lines = 1,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'bg-bg-3 rounded overflow-hidden';

    const variantStyles = {
      text: 'h-4',
      circular: 'rounded-full',
      rectangular: '',
      card: '',
    };

    const content = variant === 'text' && lines > 1 ? (
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <motion.div
            key={i}
            className={twMerge(clsx(baseStyles, variantStyles.text, i === lines - 1 && 'w-3/4'))}
            style={{ width: i === lines - 1 ? '75%' : '100%' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1, duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    ) : (
      <motion.div
        className={twMerge(clsx(baseStyles, variantStyles[variant]))}
        style={{ width, height }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    );

    return (
      <div ref={ref} className={twMerge(clsx(className))} style={style} {...props}>
        {content}
      </div>
    );
  }
);

Skeleton.displayName = 'Skeleton';

export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const SkeletonCard = forwardRef<HTMLDivElement, SkeletonCardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={twMerge(clsx('bg-bg-1 border-hairline rounded-lg overflow-hidden', className))} {...props}>
      <Skeleton variant="rectangular" width="100%" height="160" />
      <div className="p-6 space-y-4">
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" lines={3} />
        <div className="flex gap-2">
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="text" width="60%" />
        </div>
      </div>
    </div>
  )
);
SkeletonCard.displayName = 'SkeletonCard';