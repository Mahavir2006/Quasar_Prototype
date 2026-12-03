'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BorderBeamProps {
  className?: string;
  duration?: number;
  color?: string;
  opacity?: number;
}

export function BorderBeam({ className, duration = 3000, color = 'var(--color-ember-500)', opacity = 0.6 }: BorderBeamProps) {
  const [positions, setPositions] = useState<Array<{ x: number; y: number }>>([]);
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const generatePositions = () => {
      const newPositions = [
        { x: Math.random(), y: Math.random() },
        { x: Math.random(), y: Math.random() },
      ];
      setPositions(newPositions);
    };

    generatePositions();
    intervalRef.current = setInterval(generatePositions, duration);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [duration]);

  return (
    <div className={className} aria-hidden="true">
      {positions.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-gradient-to-r"
          style={{
            left: `${pos.x * 100}%`,
            top: `${pos.y * 100}%`,
            width: '200px',
            height: '1px',
            background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
            opacity,
            transformOrigin: 'center',
          }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity }}
          exit={{ scaleX: 0, opacity: 0 }}
          transition={{ duration: duration / 1000, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </div>
  );
}

export function BorderBeamStatic({ className, color = 'var(--color-ember-500)', opacity = 0.3 }: { className?: string; color?: string; opacity?: number }) {
  return (
    <div className={twMerge(clsx('relative overflow-hidden', className))} aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(90deg, ${color} 1px, transparent 1px),
            linear-gradient(${color} 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          opacity,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
        }}
      />
    </div>
  );
}