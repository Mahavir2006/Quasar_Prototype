'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SkillState, SkillStateColor } from '@/lib/labels';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'skill' | 'eligibility' | 'outline' | 'mono';
  skillState?: SkillState;
  eligibility?: 'eligible' | 'not-eligible' | 'pending';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'default',
      skillState,
      eligibility,
      size = 'md',
      dot = false,
      children,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center gap-1.5 font-mono font-medium
      rounded-full border-hairline
      transition-colors duration-150
    `;

    const sizeStyles = {
      sm: 'px-2 py-0.5 text-[11px]',
      md: 'px-2.5 py-1 text-[12px]',
      lg: 'px-3 py-1.5 text-[13px]',
    };

    const dotStyles = dot ? 'w-2 h-2 rounded-full flex-shrink-0' : '';

    let variantStyles = '';
    let dotColor = '';

    if (skillState) {
      const skillStateStyles: Record<SkillState, string> = {
        [SkillState.CLAIMED]: 'bg-bg-2 text-ink-3 border-line',
        [SkillState.OBSERVED]: 'bg-info/10 text-info border-info/30',
        [SkillState.EVIDENCE_LINKED]: 'bg-pend/10 text-pend border-pend/30',
        [SkillState.VERIFIED]: 'bg-ok/10 text-ok border-ok/30',
        [SkillState.EXPIRED]: 'bg-block/10 text-block border-block/30',
      };
      variantStyles = skillStateStyles[skillState];
      dotColor = SkillStateColor[skillState];
    } else if (eligibility) {
      const eligibilityStyles = {
        eligible: 'bg-ok/10 text-ok border-ok/30',
        'not-eligible': 'bg-block/10 text-block border-block/30',
        pending: 'bg-pend/10 text-pend border-pend/30',
      };
      variantStyles = eligibilityStyles[eligibility];
      dotColor = eligibility === 'eligible' ? 'var(--color-ok)' : eligibility === 'not-eligible' ? 'var(--color-block)' : 'var(--color-pend)';
    } else if (variant === 'outline') {
      variantStyles = 'bg-transparent text-ink-2 border-line';
    } else if (variant === 'mono') {
      variantStyles = 'bg-bg-2 text-ink-1 border-line';
    } else {
      variantStyles = 'bg-bg-2 text-ink-1 border-line';
    }

    return (
      <span
        ref={ref}
        className={twMerge(clsx(baseStyles, sizeStyles[size], variantStyles, className))}
        style={style}
        {...props}
      >
        {dot && <span className={dotStyles} style={{ backgroundColor: dotColor }} />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };