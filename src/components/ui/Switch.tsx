'use client';

import React, { forwardRef, useId, HTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SwitchProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'type'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-5' },
  md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-6' },
  lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', translate: 'translate-x-7' },
};

const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      label,
      description,
      size = 'md',
      className,
      id: providedId,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const [isChecked, setIsChecked] = React.useState(checked ?? defaultChecked);
    const [isFocused, setIsFocused] = React.useState(false);

    const controlled = checked !== undefined;

    const handleClick = () => {
      if (disabled) return;
      const newChecked = !isChecked;
      if (!controlled) setIsChecked(newChecked);
      onCheckedChange?.(newChecked);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleClick();
      }
    };

    const currentChecked = controlled ? checked : isChecked;
    const sizes = sizeStyles[size];

    return (
      <label className={twMerge(clsx('inline-flex items-start gap-3 cursor-pointer', className))}>
        <button
          ref={ref}
          role="switch"
          aria-checked={currentChecked}
          aria-disabled={disabled}
          id={id}
          aria-describedby={description ? `${id}-desc` : undefined}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          className="relative flex-shrink-0"
          style={{ width: sizes.track, height: sizes.track.split(' ')[1] }}
          {...props}
        >
          <motion.div
            className={twMerge(clsx(
              'relative rounded-full bg-bg-3 border-hairline transition-colors duration-200',
              currentChecked && 'bg-ember-500 border-ember-500',
              isFocused && 'ring-2 ring-ember-500 ring-offset-2 ring-offset-bg-0',
              disabled && 'opacity-50 cursor-not-allowed'
            ))}
            style={{ width: sizes.track, height: sizes.track.split(' ')[1] }}
            animate={{ backgroundColor: currentChecked ? 'var(--color-ember-500)' : 'var(--color-bg-3)' }}
          />
          <motion.div
            className={twMerge(clsx(
              'absolute top-1/2 left-1/2 rounded-full bg-white shadow-lg transition-all duration-200 ease',
              '-translate-y-1/2',
              currentChecked ? sizes.translate : '-translate-x-1/2'
            ))}
            style={{ width: sizes.thumb, height: sizes.thumb.split(' ')[1] }}
            animate={{
              x: currentChecked ? parseInt(sizes.translate) : 0,
            }}
          />
        </button>
        {(label || description) && (
          <div className="pt-1 min-w-0">
            {label && <span className="text-body ink-1 font-medium">{label}</span>}
            {description && <p id={`${id}-desc`} className="text-small ink-2 mt-0.5">{description}</p>}
          </div>
        )}
      </label>
    );
  }
);

Switch.displayName = 'Switch';

export { Switch };