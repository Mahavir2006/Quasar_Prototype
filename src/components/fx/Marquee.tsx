'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface MarqueeProps {
  children: React.ReactNode;
  speed?: number;
  direction?: 'left' | 'right';
  paused?: boolean;
  reverse?: boolean;
  className?: string;
}

export function Marquee({
  children,
  speed = 50,
  direction = 'left',
  paused = false,
  reverse = false,
  className,
}: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const animationRef = useRef<number>();

  useEffect(() => {
    const measure = () => {
      if (containerRef.current && contentRef.current) {
        setWidth(contentRef.current.scrollWidth);
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (containerRef.current) observer.observe(containerRef.current);
    if (contentRef.current) observer.observe(contentRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || width <= containerWidth) return;

    const duration = width / speed;

    const animate = () => {
      const start = direction === 'left' ? containerWidth : -width;
      const end = direction === 'left' ? -width : containerWidth;

      animationRef.current = requestAnimationFrame(function loop(timestamp) {
        if (!animationRef.current) return;

        const progress = ((timestamp / 1000) % duration) / duration;
        const x = start + (end - start) * progress;

        if (contentRef.current) {
          contentRef.current.style.transform = `translateX(${x}px)`;
        }

        animationRef.current = requestAnimationFrame(loop);
      });
    };

    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [width, containerWidth, speed, direction, paused]);

  return (
    <div
      ref={containerRef}
      className={twMerge(clsx('relative overflow-hidden', className))}
      onMouseEnter={() => !paused && contentRef.current && (contentRef.current.style.animationPlayState = 'paused')}
      onMouseLeave={() => !paused && contentRef.current && (contentRef.current.style.animationPlayState = 'running')}
    >
      <motion.div
        ref={contentRef}
        className="flex whitespace-nowrap"
        style={{
          willChange: 'transform',
          display: 'flex',
        }}
      >
        {children}
        {children}
      </motion.div>
    </div>
  );
}