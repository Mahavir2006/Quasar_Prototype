'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  thickness?: number;
  showValue?: boolean;
  label?: string;
  color?: string;
  backgroundColor?: string;
  thresholds?: Array<{ value: number; color: string; label?: string }>;
  className?: string;
  animate?: boolean;
  duration?: number;
}

export function Gauge({
  value,
  min = 0,
  max = 100,
  size = 160,
  thickness = 12,
  showValue = true,
  label,
  color = 'var(--color-ember-500)',
  backgroundColor = 'var(--color-bg-3)',
  thresholds,
  className,
  animate = true,
  duration = 1.5,
}: GaugeProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedValue = Math.max(min, Math.min(max, value));
  const percentage = (clampedValue - min) / (max - min);
  const strokeDashoffset = circumference * (1 - percentage);

  const getColor = (val: number) => {
    if (thresholds) {
      for (let i = thresholds.length - 1; i >= 0; i--) {
        const threshold = thresholds[i];
        if (threshold && val >= threshold.value) return threshold.color;
      }
    }
    return color;
  };

  const currentColor = getColor(clampedValue);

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
            stroke={currentColor}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animate ? circumference : strokeDashoffset}
            animate={{ strokeDashoffset }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            transform="rotate(-90deg)"
            transformOrigin="center"
          />
          {thresholds && thresholds.map((t, i) => {
            const thresholdPercentage = (t.value - min) / (max - min);
            const angle = thresholdPercentage * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const x = size / 2 + (radius + thickness / 2 + 4) * Math.cos(rad);
            const y = size / 2 + (radius + thickness / 2 + 4) * Math.sin(rad);
            return (
              <motion.circle
                key={i}
                cx={x}
                cy={y}
                r={4}
                fill={t.color}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1, type: 'spring', stiffness: 300, damping: 20 }}
              />
            );
          })}
        </svg>

        {showValue && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center flex-col"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <span className="font-mono tabular-nums text-3xl font-semibold ink-1">
              {clampedValue.toFixed(0)}
            </span>
            {label && <span className="font-sans text-xs ink-2">{label}</span>}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export interface GaugeArcProps {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  thickness?: number;
  color?: string;
  backgroundColor?: string;
  className?: string;
}

export function GaugeArc({ value, min = 0, max = 100, size = 120, thickness = 10, color = 'var(--color-ember-500)', backgroundColor = 'var(--color-bg-3)', className }: GaugeArcProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = (value - min) / (max - min);
  const strokeDashoffset = circumference * (1 - percentage);

  return (
    <div className={twMerge(clsx('relative', className))} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={thickness}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90deg)"
          transformOrigin="center"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
    </div>
  );
}