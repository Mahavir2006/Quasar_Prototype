'use client';

import React, { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Info, ChevronDown, ChevronUp, FileText, Search, Target, ArrowRight, Shield } from 'lucide-react';

export interface ExplainPanelProps {
  title: string;
  whatWasAssessed: string;
  evidenceAndInputs: string;
  contributingFactors: string;
  version: string;
  nextActionableStep: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const EXPLAIN_FIELDS = [
  { key: 'whatWasAssessed', label: 'What was assessed', icon: Target, color: 'var(--color-info)' },
  { key: 'evidenceAndInputs', label: 'Evidence & inputs used', icon: FileText, color: 'var(--color-pend)' },
  { key: 'contributingFactors', label: 'Contributing factors & limitations', icon: Search, color: 'var(--color-ok)' },
  { key: 'version', label: 'Exact version', icon: Shield, color: 'var(--color-ember-500)' },
  { key: 'nextActionableStep', label: 'Next actionable step', icon: ArrowRight, color: 'var(--color-block)' },
] as const;

const ExplainPanel = forwardRef<HTMLDivElement, ExplainPanelProps>(
  (
    {
      title,
      whatWasAssessed,
      evidenceAndInputs,
      contributingFactors,
      version,
      nextActionableStep,
      open = false,
      onOpenChange,
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(open);

    const handleToggle = () => {
      const newOpen = !isOpen;
      setIsOpen(newOpen);
      onOpenChange?.(newOpen);
    };

    const fields = {
      whatWasAssessed,
      evidenceAndInputs,
      contributingFactors,
      version,
      nextActionableStep,
    };

    return (
      <div ref={ref} className={twMerge(clsx('bg-bg-1 border-hairline rounded-lg overflow-hidden', className))} {...props}>
        <button
          onClick={handleToggle}
          className="w-full flex items-center justify-between p-4 hover:bg-bg-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-inset"
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-info flex-shrink-0" />
            <span className="font-medium text-ink-1">{title}</span>
          </div>
          <motion.div
            className="text-ink-3"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-line overflow-hidden"
            >
              <div className="p-4 space-y-4">
                {EXPLAIN_FIELDS.map(({ key, label, icon: Icon, color }) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 flex-shrink-0" style={{ color }} />
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{label}</span>
                    </div>
                    <p className="ml-6 text-body ink-2 leading-relaxed">{fields[key as keyof typeof fields]}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

ExplainPanel.displayName = 'ExplainPanel';

export interface InlineExplainProps {
  whatWasAssessed: string;
  evidenceAndInputs: string;
  contributingFactors: string;
  version: string;
  nextActionableStep: string;
  className?: string;
}

export const InlineExplain = ({ whatWasAssessed, evidenceAndInputs, contributingFactors, version, nextActionableStep, className }: InlineExplainProps) => {
  const fields = { whatWasAssessed, evidenceAndInputs, contributingFactors, version, nextActionableStep };

  return (
    <div className={twMerge(clsx('bg-bg-1 border-hairline rounded-lg p-4 space-y-4', className))}>
      {EXPLAIN_FIELDS.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className="flex gap-3">
          <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color }} />
          <div className="flex-1 min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{label}</p>
            <p className="text-body ink-2 mt-0.5 leading-relaxed">{fields[key as keyof typeof fields]}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export { ExplainPanel };