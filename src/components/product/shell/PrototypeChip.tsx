'use client';

import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Info, X, Shield, FileText, Zap } from 'lucide-react';
import { useUIStore } from '@/store';
import { Tooltip } from '@/components/ui/Tooltip';

export function PrototypeChip() {
  const { prototypeDisclosureOpen, togglePrototypeDisclosure } = useUIStore();

  const scopeItems = [
    { icon: Shield, label: 'BUILT', desc: 'UI flows: profile, consent, eligibility, appeals, audit ledger, signing and hashing run for real in-browser' },
    { icon: FileText, label: 'LIMITED', desc: 'Curated JDs, sandboxed code' },
    { icon: Zap, label: 'SIMULATED', desc: 'Email replies, forecasts, accreditation export, sandbox execution, CP-SAT scheduling' },
  ];

  return (
    <>
      <Tooltip content="Prototype scope disclosure" side="bottom">
        <motion.button
          onClick={togglePrototypeDisclosure}
          className="fixed bottom-4 right-16 z-[60] flex items-center gap-1.5 px-3 py-1.5 bg-bg-0/90 backdrop-blur-md border-hairline rounded-full text-[11px] font-mono text-ember-500 shadow-lg"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          aria-label="Prototype disclosure"
          aria-expanded={prototypeDisclosureOpen}
        >
          <Info className="w-3 h-3" />
          <span>Prototype · simulated data</span>
        </motion.button>
      </Tooltip>

      <AnimatePresence>
        {prototypeDisclosureOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-14 right-6 z-[60] w-full max-w-md"
          >
            <motion.div
              className="bg-bg-0 border-hairline rounded-xl p-6 shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-h3 font-semibold ink-1">Prototype scope</h3>
                <button
                  onClick={togglePrototypeDisclosure}
                  className="p-1 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
                  aria-label="Close disclosure"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {scopeItems.map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex gap-3 p-4 bg-bg-1 rounded-lg"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-bg-2 flex items-center justify-center text-ember-500">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-1">{item.label}</div>
                      <p className="text-small ink-2">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}

                <div className="pt-4 border-t border-line">
                  <p className="text-small ink-3">
                    <strong className="ink-1">Never claim:</strong> legal certification or guaranteed placement outcomes anywhere in the UI.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}