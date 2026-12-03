'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'onClick' | 'children'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      magnetic = false,
      loading = false,
      fullWidth = false,
      iconLeft,
      iconRight,
      children,
      className,
      onClick,
      disabled,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center gap-2 font-sans font-medium
      rounded-md border-hairline transition-all duration-150 ease
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0
      disabled:opacity-40 disabled:cursor-not-allowed
      select-none
    `;

    const variantStyles = {
      primary: `
        bg-bg-2 text-ink-1 border-ember-500/20
        hover:bg-ember-500/10 hover:border-ember-500/40 hover:ember-glow-subtle
        active:bg-ember-500/20 active:border-ember-500/50
      `,
      secondary: `
        bg-bg-2 text-ink-1 border-line
        hover:bg-bg-3 hover:border-line-strong
        active:bg-bg-3
      `,
      ghost: `
        bg-transparent text-ink-2 border-transparent
        hover:bg-bg-2 hover:text-ink-1
        active:bg-bg-3
      `,
      danger: `
        bg-bg-2 text-block border-block/20
        hover:bg-block/10 hover:border-block/40 hover:shadow-[0_0_12px_rgb(229_103_107_/_0.15)]
        active:bg-block/20 active:border-block/50
      `,
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-[13px] gap-1.5',
      md: 'px-4 py-2 text-[15px] gap-2',
      lg: 'px-6 py-3 text-[16px] gap-2.5',
    };

    const magneticStyles = magnetic ? 'relative overflow-visible' : '';

    return (
      <motion.button
        ref={ref}
        className={twMerge(clsx(baseStyles, variantStyles[variant], sizeStyles[size], fullWidth && 'w-full', magneticStyles, className))}
        onClick={onClick}
        disabled={disabled || loading}
        style={style}
        whileHover={magnetic ? { scale: 1.02 } : undefined}
        whileTap={magnetic ? { scale: 0.98 } : undefined}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {iconLeft && !loading && <span className="flex-shrink-0">{iconLeft}</span>}
        <span className={loading ? 'opacity-0' : ''}>{children}</span>
        {iconRight && !loading && <span className="flex-shrink-0">{iconRight}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export { Button };