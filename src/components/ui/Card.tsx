'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends Omit<HTMLMotionProps<'div'>, 'onClick'> {
  variant?: 'flat' | 'raised' | 'spotlight';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'flat',
      padding = 'md',
      hover = false,
      onClick,
      children,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      bg-bg-1 border-hairline rounded-lg
      transition-all duration-200 ease
    `;

    const variantStyles = {
      flat: 'bg-bg-1',
      raised: 'bg-bg-1 shadow-lg',
      spotlight: 'bg-bg-1 relative overflow-hidden',
    };

    const paddingStyles = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    const hoverStyles = hover ? 'hover:border-line-strong hover:shadow-xl cursor-pointer' : '';

    const spotlightStyles = variant === 'spotlight' ? `
      before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-r before:from-ember-500/10 before:to-transparent before:opacity-0 before:transition-opacity
      hover:before:opacity-100
    ` : '';

    return (
      <motion.div
        ref={ref}
        className={twMerge(clsx(baseStyles, variantStyles[variant], paddingStyles[padding], hoverStyles, spotlightStyles, className))}
        onClick={onClick}
        style={style}
        whileHover={onClick && variant === 'spotlight' ? { x: 4 } : undefined}
        whileTap={onClick ? { scale: 0.99 } : undefined}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={clsx('mb-4', className)} {...props}>{children}</div>
  )
);
CardHeader.displayName = 'CardHeader';

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3 ref={ref} className={clsx('text-h3 font-semibold ink-1', className)} {...props}>{children}</h3>
  )
);
CardTitle.displayName = 'CardTitle';

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;
export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={clsx('text-body ink-2 mt-1', className)} {...props}>{children}</p>
  )
);
CardDescription.displayName = 'CardDescription';

export type CardContentProps = HTMLAttributes<HTMLDivElement>;
export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={clsx(className)} {...props}>{children}</div>
  )
);
CardContent.displayName = 'CardContent';

export type CardFooterProps = HTMLAttributes<HTMLDivElement>;
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={clsx('mt-4 pt-4 border-t border-line flex items-center gap-3', className)} {...props}>{children}</div>
  )
);
CardFooter.displayName = 'CardFooter';

export { Card };