'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User, Briefcase, Users } from 'lucide-react';
import { PersonaType } from '@/lib/labels';
import { useSessionStore } from '@/store';

const PERSONA_ICONS = {
  student: User,
  officer: Briefcase,
  recruiter: Users,
};

const PERSONA_LABELS = {
  student: 'Student',
  officer: 'T&P Officer',
  recruiter: 'Recruiter',
};

export function PersonaPill({ persona, onChange }: { persona: PersonaType; onChange: (p: PersonaType) => void }) {
  const personas: PersonaType[] = ['student', 'officer', 'recruiter'];

  return (
    <motion.div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[50] flex items-center gap-1 bg-bg-0/80 backdrop-blur-md border-hairline rounded-full p-1 px-3"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      role="group"
      aria-label="Persona switcher"
    >
      {personas.map((p, i) => {
        const Icon = PERSONA_ICONS[p];
        const isActive = persona === p;
        return (
          <motion.button
            key={p}
            layoutId={`persona-${p}`}
            onClick={() => onChange(p)}
            className={twMerge(clsx(
              'relative flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium font-sans transition-all duration-200',
              isActive
                ? 'text-ink-1 bg-bg-2 shadow-sm'
                : 'text-ink-3 hover:text-ink-2 hover:bg-bg-1'
            ))}
            aria-pressed={isActive}
            aria-label={PERSONA_LABELS[p]}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{PERSONA_LABELS[p]}</span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}