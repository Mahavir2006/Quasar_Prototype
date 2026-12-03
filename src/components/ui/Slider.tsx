'use client';

import { forwardRef, useRef, useEffect, useState, HTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value: number | number[];
  onValueChange: (value: number | number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  showValue?: boolean;
  valueFormat?: (value: number) => string;
  className?: string;
}

export interface SliderThumbProps extends HTMLAttributes<HTMLButtonElement> {
  index?: number;
}

const Slider = forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      value,
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      orientation = 'horizontal',
      showValue = true,
      valueFormat,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [values, setValues] = useState<Array<number>>(
      Array.isArray(value) ? value : [value]
    );
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const thumbsRef = useRef<Array<HTMLButtonElement | null>>([]);

    useEffect(() => {
      const newValues = Array.isArray(value) ? value : [value];
      setValues(newValues);
    }, [value]);

    const clamp = (val: number) => Math.max(min, Math.min(max, val));
    const snap = (val: number) => Math.round(val / step) * step;

    const getPercentage = (val: number) => ((val - min) / (max - min)) * 100;

    const handleMouseDown = (index: number) => (e: React.MouseEvent) => {
      if (disabled) return;
      e.preventDefault();
      setActiveIndex(index);
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (activeIndex === null || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      let percentage: number;
      if (orientation === 'horizontal') {
        percentage = ((e.clientX - rect.left) / rect.width) * 100;
      } else {
        percentage = ((rect.bottom - e.clientY) / rect.height) * 100;
      }
      percentage = Math.max(0, Math.min(100, percentage));
      const newValue = snap(min + (percentage / 100) * (max - min));
      const newValues = [...values];
      newValues[activeIndex] = newValue;
      setValues(newValues);
      onValueChange(newValues.length === 1 ? newValues[0]! : newValues);
    };

    const handleMouseUp = () => {
      setActiveIndex(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    const handleKeyDown = (index: number) => (e: React.KeyboardEvent) => {
      if (disabled) return;
      const newValues = [...values];
      let change = 0;
      if (orientation === 'horizontal') {
        if (e.key === 'ArrowRight') change = step;
        if (e.key === 'ArrowLeft') change = -step;
      } else {
        if (e.key === 'ArrowUp') change = step;
        if (e.key === 'ArrowDown') change = -step;
      }
      if (e.key === 'Home') newValues[index] = min;
      else if (e.key === 'End') newValues[index] = max;
      else if (change !== 0) newValues[index] = clamp(snap((newValues[index] ?? min) + change));
      else return;
      e.preventDefault();
      setValues(newValues);
      onValueChange(newValues.length === 1 ? newValues[0]! : newValues);
    };

    const isRange = values.length > 1;

    return (
      <div
        ref={ref}
        className={twMerge(clsx(
          'relative',
          orientation === 'horizontal' ? 'w-full h-6' : 'h-full w-6',
          className
        ))}
        {...props}
      >
        <div
          ref={trackRef}
          className={twMerge(clsx(
            'relative rounded-full bg-bg-3',
            orientation === 'horizontal' ? 'h-1 w-full' : 'w-1 h-full'
          ))}
          role="slider"
          aria-disabled={disabled}
          aria-orientation={orientation}
        >
          {isRange && values.length >= 2 && (
            <motion.div
              className="absolute rounded-full bg-ember-500"
              style={orientation === 'horizontal'
                ? { left: `${getPercentage(values[0]!)}%`, right: `${100 - getPercentage(values[1]!)}%`, top: 0, bottom: 0 }
                : { bottom: `${getPercentage(values[0]!)}%`, top: `${100 - getPercentage(values[1]!)}%`, left: 0, right: 0 }
              }
              animate={{ opacity: 1 }}
            />
          )}
          {values.map((val, index) => (
            <motion.button
              key={index}
              ref={(el) => { thumbsRef.current[index] = el; }}
              className={twMerge(clsx(
                'absolute rounded-full bg-white border-2 border-ember-500 shadow-lg',
                'transition-all duration-150 ease',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0',
                activeIndex === index && 'scale-110 shadow-xl',
                disabled && 'opacity-50 cursor-not-allowed'
              ))}
              style={{
                width: 20,
                height: 20,
                transform: 'translate(-50%, -50%)',
                [orientation === 'horizontal' ? 'left' : 'bottom']: `${getPercentage(val)}%`,
                [orientation === 'horizontal' ? 'top' : 'left']: '50%',
              }}
              onMouseDown={handleMouseDown(index)}
              onKeyDown={handleKeyDown(index)}
              disabled={disabled}
              aria-valuenow={val}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-orientation={orientation}
              tabIndex={disabled ? -1 : 0}
            >
              {showValue && (
                <motion.div
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-bg-3 border-hairline rounded text-[11px] font-mono text-ink-1 whitespace-nowrap opacity-0 pointer-events-none"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: activeIndex === index ? 1 : 0, y: activeIndex === index ? 0 : 4 }}
                  transition={{ duration: 0.15 }}
                >
                  {valueFormat ? valueFormat(val) : val.toString()}
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
        {children}
      </div>
    );
  }
);

Slider.displayName = 'Slider';

export { Slider };