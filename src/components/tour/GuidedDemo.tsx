'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { X, Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Shield, User, Briefcase, Users, Zap, Database, GitBranch, ShieldCheck, Calendar, FileText, BarChart, Settings, CheckCircle, AlertCircle } from 'lucide-react';
import { useTourStore, useSessionStore, useStudentStore, useOfficerStore, useUIStore } from '@/store';
import { PLANS } from '@/data/cohort';
import { PersonaType, SectionId } from '@/lib/labels';
import { Button } from '@/components/ui/Button';

const TOUR_STEPS = [
  {
    id: 'step-1',
    persona: 'student' as PersonaType,
    section: SectionId.STUDENT_PASSPORT,
    target: '[data-tour="sql-card"]',
    caption: 'Pushing code earns Evidence-linked. Never Verified.',
    title: 'Evidence Passport — SQL Card',
    duration: 10000,
  },
  {
    id: 'step-2',
    persona: 'student' as PersonaType,
    section: SectionId.STUDENT_PASSPORT,
    target: '[data-tour="verify-sql"]',
    caption: 'Proof of understanding, not an AI-detector score.',
    title: 'Verify Now — SQL Verification',
    duration: 20000,
    run: () => {
      useStudentStore.getState().verifySkill('esco:sql', 'REPO_MUTATION', 0.86);
    },
  },
  {
    id: 'step-3',
    persona: 'student' as PersonaType,
    section: SectionId.STUDENT_DRIVES_APPEALS,
    target: '[data-tour="kestrel-drive"]',
    caption: 'Rule v1.3. Reason codes. Reproducible.',
    title: 'Drives — Kestrel Flips to Eligible',
    duration: 10000,
  },
  {
    id: 'step-4',
    persona: 'officer' as PersonaType,
    section: SectionId.OFFICER_COHORT,
    target: '[data-tour="sql-heatmap"]',
    caption: 'Where is the batch weak, and why?',
    title: 'Cohort Dashboard — SQL Column',
    duration: 10000,
  },
  {
    id: 'step-5',
    persona: 'officer' as PersonaType,
    section: SectionId.OFFICER_WIND_TUNNEL,
    target: '[data-tour="wind-tunnel-canvas"]',
    caption: 'SQL alone blocks 41 students.',
    title: 'Wind Tunnel — Particle Flow',
    duration: 12000,
  },
  {
    id: 'step-6',
    persona: 'officer' as PersonaType,
    section: SectionId.OFFICER_WIND_TUNNEL,
    target: '[data-tour="plan-controls"]',
    caption: 'Simulate before you intervene, and check fairness first.',
    title: 'Wind Tunnel — Plans A, B, C & Fairness',
    duration: 18000,
    run: () => {
      const { runPlan } = useOfficerStore.getState();
      if (PLANS[0]) runPlan(PLANS[0]); // Plan A
      setTimeout(() => { if (PLANS[1]) runPlan(PLANS[1]); }, 3000); // Plan B
      setTimeout(() => { if (PLANS[2]) runPlan(PLANS[2]); }, 6000); // Plan C
    },
  },
  {
    id: 'step-7',
    persona: 'officer' as PersonaType,
    section: SectionId.OFFICER_APPROVAL_GATE,
    target: '[data-tour="approval-gate"]',
    caption: 'AI proposes. Humans decide.',
    title: 'ApprovalGate — Approve Plan',
    duration: 10000,
  },
  {
    id: 'step-8',
    persona: 'officer' as PersonaType,
    section: SectionId.OFFICER_GOVERNANCE,
    target: '[data-tour="audit-ledger"]',
    caption: 'Every decision is tamper-evident.',
    title: 'Governance — Verify Chain, Tamper, Restore',
    duration: 12000,
    run: () => {
      useOfficerStore.getState().verifyLedger();
      setTimeout(() => useOfficerStore.getState().tamperLedger(2, { decision: 'GRANTED' }), 3000);
      setTimeout(() => useOfficerStore.getState().restoreLedger(), 6000);
    },
  },
  {
    id: 'step-9',
    persona: 'recruiter' as PersonaType,
    section: SectionId.RECRUITER_CANDIDATES,
    target: '[data-tour="recruiter-candidates"]',
    caption: 'Filter Verified SQL; Ananya appears with MATCH_VERIFIED_SQL.',
    title: 'Recruiter — Candidate Search',
    duration: 10000,
  },
  {
    id: 'step-10',
    persona: 'student' as PersonaType,
    section: SectionId.STUDENT_PRIVACY_CONSENT,
    target: '[data-tour="revoke-github"]',
    caption: 'Revocable in one click.',
    title: 'Privacy — Revoke GitHub Consent',
    duration: 10000,
    run: () => {
      useStudentStore.getState().revokeConsent('GITHUB_READ');
    },
  },
  {
    id: 'step-11',
    persona: 'student' as PersonaType,
    section: SectionId.STUDENT_PASSPORT,
    target: null,
    caption: 'AXIOM. Placement, proven.',
    title: 'Tour Complete',
    duration: 5000,
  },
];

export function GuidedDemo() {
  const { isActive, currentStep, paused, startTour, nextStep, prevStep, pauseTour, resumeTour, endTour } = useTourStore();
  const { setPersona, setSection } = useSessionStore();
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const [showCaption, setShowCaption] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const targetRef = useRef<HTMLElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const step = TOUR_STEPS[currentStep];
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;

  const switchContext = (step: typeof TOUR_STEPS[0]) => {
    if (step.persona !== useSessionStore.getState().persona) {
      setPersona(step.persona);
    }
    if (step.section !== useSessionStore.getState().section) {
      setSection(step.section);
    }
  };

  useEffect(() => {
    if (!isActive) return;
    if (step) switchContext(step);
  }, [isActive, currentStep]);

  useEffect(() => {
    if (!isActive || !step || paused) return;

    const findTarget = () => {
      if (!step.target) {
        setSpotlightRect(null);
        return;
      }
      const el = document.querySelector(step.target) as HTMLElement;
      if (el) {
        targetRef.current = el;
        const rect = el.getBoundingClientRect();
        setSpotlightRect(rect);

        if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
        resizeObserverRef.current = new ResizeObserver(() => {
          if (targetRef.current) setSpotlightRect(targetRef.current.getBoundingClientRect());
        });
        resizeObserverRef.current.observe(el);
      } else {
        const timer = setTimeout(findTarget, 100);
        return () => clearTimeout(timer);
      }
    };

    findTarget();

    if (step.run) {
      step.run();
    }

    if (step.duration > 0) {
      timeoutRef.current = setTimeout(() => {
        if (currentStep < TOUR_STEPS.length - 1) {
          nextStep();
        } else {
          endTour();
        }
      }, step.duration);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
    };
  }, [isActive, currentStep, paused, step]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive) return;
      if (e.key === 'Escape') {
        if (paused) endTour();
        else pauseTour();
      }
      if (e.key === ' ') {
        e.preventDefault();
        paused ? resumeTour() : pauseTour();
      }
      if (e.key === 'ArrowRight' && !paused) nextStep();
      if (e.key === 'ArrowLeft' && !paused) prevStep();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, paused]);

  useEffect(() => {
    const handleClick = () => {
      if (isActive && !paused) {
        pauseTour();
        setShowCaption(true);
      }
    };
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [isActive, paused]);

  if (!isActive) return null;

  const stepPersonaIcons = {
    student: User,
    officer: Briefcase,
    recruiter: Users,
  };

  const StepIcon = stepPersonaIcons[step?.persona || 'student'];

  return (
    <>
      {spotlightRect && (
        <motion.div
          className="fixed inset-0 z-[499] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <svg className="w-full h-full" style={{ overflow: 'visible' }}>
            <defs>
              <mask id="spotlight-mask">
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                <rect
                  x={spotlightRect.left - 8}
                  y={spotlightRect.top - 8}
                  width={spotlightRect.width + 16}
                  height={spotlightRect.height + 16}
                  rx={8}
                  fill="black"
                />
              </mask>
            </defs>
            <rect x="0" y="0" width="100%" height="100%" fill="rgba(9,9,11,0.85)" mask="url(#spotlight-mask)" />
          </svg>
        </motion.div>
      )}

      <AnimatePresence>
        {showCaption && (
          <motion.div
            key={currentStep}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[500] w-full max-w-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="bg-bg-0 border-hairline rounded-xl p-6 shadow-2xl"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-ember-500/20 flex items-center justify-center text-ember-500">
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500">Step {currentStep + 1} of {TOUR_STEPS.length}</p>
                    <p className="font-semibold ink-1">{step?.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={prevStep} disabled={currentStep === 0} className="p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors" aria-label="Previous">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={() => paused ? resumeTour() : pauseTour()} className="p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors" aria-label={paused ? 'Resume' : 'Pause'}>
                    {paused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>
                  <button onClick={nextStep} disabled={currentStep === TOUR_STEPS.length - 1} className="p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors" aria-label="Next">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button onClick={endTour} className="p-2 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors" aria-label="Exit tour">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <div className="h-2 bg-bg-3 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-ember-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: step?.duration ? step.duration / 1000 : 0.5 }}
                  />
                </div>
              </div>

              <p className="text-body ink-2">{step?.caption}</p>

              {currentStep === TOUR_STEPS.length - 1 && (
                <div className="mt-6 flex gap-3">
                  <Button onClick={() => { endTour(); useSessionStore.getState().resetDemo(); }} className="flex-1">Explore freely</Button>
                  <Button variant="secondary" onClick={() => { startTour(); }} className="flex-1">Restart tour</Button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {paused && !showCaption && (
        <motion.div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-3 bg-bg-0 border-hairline rounded-lg px-4 py-2 shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-small ink-2">Tour paused</p>
          <Button size="sm" onClick={resumeTour}><Play className="w-4 h-4" /> Resume</Button>
          <Button size="sm" variant="secondary" onClick={endTour}>Exit</Button>
        </motion.div>
      )}
    </>
  );
}