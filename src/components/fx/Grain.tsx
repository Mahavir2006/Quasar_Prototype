'use client';

import React, { useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Grain({ opacity = 0.035, className }: { opacity?: number; className?: string }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 300;
    canvas.width = size;
    canvas.height = size;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const value = Math.random() * 255;
      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
    el.style.backgroundImage = `url(${canvas.toDataURL('image/png')})`;
  }, []);

  return (
    <div
      ref={overlayRef}
      className={twMerge(clsx(
        'fixed inset-0 w-full h-full pointer-events-none z-[0]',
        className
      ))}
      style={{
        opacity,
        backgroundSize: '300px 300px',
        backgroundRepeat: 'repeat',
      }}
      aria-hidden="true"
    />
  );
}