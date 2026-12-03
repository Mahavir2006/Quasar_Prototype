'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

export function Cursor({ enabled = true }: { enabled?: boolean }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [visible, setVisible] = useState(false);
  const rafRef = useRef<number>();
  const targetRef = useRef({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);
  const isTouchDevice = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    isTouchDevice.current = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        setPosition({ x: e.clientX, y: e.clientY });
      }
      setVisible(true);
    };

    const handleMouseLeave = () => {
      hasMovedRef.current = false;
      setVisible(false);
    };

    const handleMouseDown = () => setScale(0.8);
    const handleMouseUp = () => setScale(1);

    const animate = () => {
      if (hasMovedRef.current) {
        setPosition(prev => ({
          x: prev.x + (targetRef.current.x - prev.x) * 0.15,
          y: prev.y + (targetRef.current.y - prev.y) * 0.15,
        }));
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);

    animate();

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  if (!enabled || isTouchDevice.current || !visible) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[499]"
      style={{ x: position.x, y: position.y }}
      animate={{ scale }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      aria-hidden="true"
    >
      <div className="-translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-ember-500/60 border-[1.5px] bg-transparent" />
    </motion.div>
  );
}

export function MagneticCursor({ children, strength = 0.3, radius = 80 }: { children: React.ReactElement<{ style?: React.CSSProperties }>; strength?: number; radius?: number }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);

      if (distance < radius) {
        const force = (1 - distance / radius) * strength;
        setPosition({ x: deltaX * force, y: deltaY * force });
      } else {
        setPosition({ x: 0, y: 0 });
      }
    };

    const handleMouseLeave = () => {
      setPosition({ x: 0, y: 0 });
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [strength, radius]);

  return (
    <div ref={ref} style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
      {React.cloneElement(children, { style: { ...children.props.style, willChange: 'transform' } })}
    </div>
  );
}