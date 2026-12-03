export const ease = [0.22, 1, 0.36, 1] as const;
export const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;
export const dur = { fast: 0.15, base: 0.25, slow: 0.45, cinematic: 0.7 } as const;
export const stagger = 0.055;

export const enter = {
  hidden: { opacity: 0, y: 16, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: dur.slow, ease } },
  exit: { opacity: 0, y: -6, transition: { duration: dur.fast, ease } },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: dur.base, ease } },
  exit: { opacity: 0, transition: { duration: dur.fast, ease } },
};

export const slideUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } },
  exit: { opacity: 0, y: -10, transition: { duration: dur.fast, ease } },
};

export const slideRight = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0, transition: { duration: dur.slow, ease } },
  exit: { opacity: 0, x: 10, transition: { duration: dur.fast, ease } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1, transition: { duration: dur.base, ease } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: dur.fast, ease } },
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: stagger,
      delayChildren: dur.fast,
    },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } },
};

export const magneticConfig = {
  strength: 0.3,
  radius: 80,
};

export const reducedMotion = typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function getTransition(type: 'fast' | 'base' | 'slow' | 'cinematic' = 'base') {
  return { duration: dur[type], ease };
}

export function getStaggerDelay(index: number, baseDelay = 0) {
  return baseDelay + index * stagger;
}