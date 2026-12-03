'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface RingProgressProps {
  value: number;
  max?: number;
  size?: number;
  thickness?: number;
  color?: string;
  backgroundColor?: string;
  showValue?: boolean;
  label?: string;
  subLabel?: string;
  className?: string;
  animate?: boolean;
  duration?: number;
  strokeLinecap?: 'butt' | 'round' | 'square';
}

export function RingProgress({
  value,
  max = 100,
  size = 80,
  thickness = 6,
  color = 'var(--color-ember-500)',
  backgroundColor = 'var(--color-bg-3)',
  showValue = true,
  label,
  subLabel,
  className,
  animate = true,
  duration = 1,
  strokeLinecap = 'round',
}: RingProgressProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.max(0, Math.min(1, value / max));
  const strokeDashoffset = circumference * (1 - percentage);

  return (
    <div className={twMerge(clsx('flex flex-col items-center', className))}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={backgroundColor}
            strokeWidth={thickness}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap={strokeLinecap}
            strokeDasharray={circumference}
            strokeDashoffset={animate ? circumference : strokeDashoffset}
            animate={{ strokeDashoffset }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            transform="rotate(-90deg)"
            transformOrigin="center"
          />
        </svg>

        {showValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono tabular-nums text-xl font-semibold ink-1">
              {Math.round(percentage * 100)}%
            </span>
            {label && <span className="font-sans text-[11px] ink-2">{label}</span>}
            {subLabel && <span className="font-mono text-[10px] ink-3">{subLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export interface MultiRingProgressProps {
  rings: Array<{
    value: number;
    max?: number;
    color: string;
    label?: string;
  }>;
  size?: number;
  thickness?: number;
  gap?: number;
  backgroundColor?: string;
  className?: string;
}

export function MultiRingProgress({
  rings,
  size = 100,
  thickness = 8,
  gap = 4,
  backgroundColor = 'var(--color-bg-3)',
  className,
}: MultiRingProgressProps) {
  return (
    <div className={twMerge(clsx('flex items-center justify-center', className))}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {rings.map((ring, i) => {
            const ringSize = size - i * (thickness + gap) * 2;
            const radius = (ringSize - thickness) / 2;
            const circumference = 2 * Math.PI * radius;
            const max = ring.max || 100;
            const percentage = Math.max(0, Math.min(1, ring.value / max));
            const strokeDashoffset = circumference * (1 - percentage);
            const offset = i * (thickness + gap);

            return (
              <g key={i}>
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={backgroundColor}
                  strokeWidth={thickness}
                />
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  transform="rotate(-90deg)"
                  transformOrigin="center"
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {rings[0] && (
            <>
              <span className="font-mono tabular-nums text-2xl font-semibold ink-1">
                {Math.round((rings[0].value / (rings[0].max || 100)) * 100)}%
              </span>
              {rings[0].label && <span className="font-sans text-[11px] ink-2">{rings[0].label}</span>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export interface ProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  thickness?: number;
  color?: string;
  backgroundColor?: string;
  className?: string;
  animate?: boolean;
}

export function ProgressRing({
  value,
  max = 100,
  size = 48,
  thickness = 4,
  color = 'var(--color-ember-500)',
  backgroundColor = 'var(--color-bg-3)',
  className,
  animate = true,
}: ProgressRingProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.max(0, Math.min(1, value / max));
  const strokeDashoffset = circumference * (1 - percentage);

  return (
    <svg
      className={twMerge(clsx(className))}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={backgroundColor}
        strokeWidth={thickness}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={animate ? circumference : strokeDashoffset}
        animate={{ strokeDashoffset }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        transform="rotate(-90deg)"
        transformOrigin="center"
      />
    </svg>
  );
}