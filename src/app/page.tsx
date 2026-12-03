'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { BorderBeam } from '@/components/fx/BorderBeam';
import { FlipWords } from '@/components/fx/FlipWords';
import { WordReveal } from '@/components/fx/WordReveal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Stat } from '@/components/ui/Stat';
import { Marquee } from '@/components/fx/Marquee';
import { Ticker } from '@/components/fx/Ticker';
import { SkillState } from '@/lib/labels';

const ProofLattice = dynamic(() => import('@/components/landing/ProofLattice').then(m => m.ProofLattice), {
  ssr: false,
  loading: () => <div className="w-full h-full" />,
});

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      ScrollTrigger.update();
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    gsap.ticker.add((time: number) => {
      lenisRef.current?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove((time: number) => {
        lenisRef.current?.raf(time * 1000);
      });
    };
  }, []);

  return (
    <>
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[99] flex items-center gap-2 px-3.5 py-2 rounded-full bg-bg-1/80 backdrop-blur-md border-hairline" role="navigation" aria-label="Section navigation">
        {['hero', 'problem', 'loop', 'evidence', 'wind-tunnel', 'trust', 'stats', 'cta'].map((section) => (
          <button
            key={section}
            className="w-2 h-2 rounded-full bg-bg-3 border-hairline transition-all duration-300 hover:bg-ember-500/50 hover:border-ember-500"
            onClick={() => {
              const el = document.getElementById(section);
              if (el) {
                lenisRef.current?.scrollTo(el, { offset: 0, duration: 1.2 });
              }
            }}
            aria-label={`Go to ${section}`}
          />
        ))}
      </nav>

      <section id="hero" className="relative min-h-[100svh] flex items-center overflow-hidden">
        <header className="absolute top-0 inset-x-0 z-20">
          <div className="container-main h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-ember-500 ember-glow-subtle" />
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-ink-1 uppercase">AXIOM</span>
            </Link>
            <div className="flex items-center gap-6 text-small">
              <Link href="/architecture" className="ink-3 hover:text-ink-1 transition-colors">
                Architecture
              </Link>
              <Link href="/impact" className="ink-3 hover:text-ink-1 transition-colors">
                Impact
              </Link>
              <Link href="/app" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 hover:text-ember-400 transition-colors">
                Launch App →
              </Link>
            </div>
          </div>
        </header>

        <div
          className="absolute inset-y-0 left-0 right-0 lg:left-[32%] lg:-right-[6%] z-0 pointer-events-none opacity-85 lg:[mask-image:linear-gradient(to_right,transparent_0%,black_24%)]"
          aria-hidden="true"
        >
          <ProofLattice />
        </div>

        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-ember-500/10 blur-[200px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-500/10 blur-[200px]" />
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-sage-500/5 blur-[200px]" />
        </div>

        <div className="relative z-10 w-full container-main py-24">
          <div className="max-w-2xl">
            <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500">QUASAR 5.0 · EDTECH · VPPCOE&amp;VA</span>
              <span className="text-ink-3">·</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                Evidence over <FlipWords words={['claims', 'PDFs', 'spreadsheets', 'guesswork']} className="text-ink-1" />
              </span>
            </div>

            <h1 className="text-display mb-8">
              Placement, <span className="font-serif italic text-gradient-ember">proven.</span>
            </h1>

            <WordReveal
              words={[
                'AXIOM turns what students claim',
                'into what they can demonstrate,',
                'then shows your T&P cell',
                'the exact skill standing between',
                '240 students and the drive.'
              ]}
              className="text-body ink-2 mb-10 max-w-xl leading-relaxed"
            />

            <div className="flex flex-wrap gap-4 mb-12">
              <Button size="lg" magnetic onClick={() => window.location.href = '/app'}>
                Launch live demo
                <span className="ml-2 font-mono text-[11px]">→</span>
              </Button>
              <Button size="lg" variant="ghost" onClick={() => lenisRef.current?.scrollTo('#problem', { duration: 1.2 })}>
                Watch the story
                <span className="ml-2 font-mono text-[11px]">↓</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 md:gap-8 text-small ink-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sage-500" aria-hidden="true" />
                <span>Quasar 5.0</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500" aria-hidden="true" />
                <span>EdTech</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-ember-500" aria-hidden="true" />
                <span>VPPCOE&amp;VA</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-500" aria-hidden="true" />
                <span>npm_irritated</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 animate-bounce cursor-pointer p-1"
          onClick={() => lenisRef.current?.scrollTo('#problem', { duration: 1.2 })}
          aria-label="Scroll to problem section"
        >
          <svg className="w-5 h-5 text-ink-3 hover:text-ink-1 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </button>
      </section>

      <Marquee className="border-y border-line py-4 bg-bg-1/40" speed={30}>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">KESTREL SYSTEMS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">NORTHWIND LABS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">ORBITLY</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">FINCH &amp; CO</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">HELIX ROBOTICS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">LUMEN ANALYTICS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">NEXT.JS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">FASTAPI</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">POSTGRESQL RLS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">REDIS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">OR-TOOLS</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">TREE-SITTER</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">ED25519</span>
        <span className="mx-8 text-ink-3">/</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">W3C VC</span>
      </Marquee>

      <section id="problem" className="relative section-padding container-main">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-12 items-start">
          <div className="sticky top-24 lg:top-32">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">02 / 08</span>
            <h2 className="text-h1 mb-6">The problem</h2>
            <p className="text-body ink-2">Five pain points that break placement season every year.</p>
          </div>

          <div className="space-y-6">
            {[
              { title: 'Skills are claimed, not proven.', desc: 'Resumes list technologies. No verification. No evidence. Just trust.', iconClass: 'bg-rose-950/50 text-rose-400 group-hover:bg-rose-500/20 group-hover:text-rose-500' },
              { title: "Students can't see their own gaps.", desc: 'No dashboard shows what\'s missing between claim and industry demand.', iconClass: 'bg-amber-950/50 text-amber-400 group-hover:bg-amber-500/20 group-hover:text-amber-500' },
              { title: 'Readiness is tested after hiring season starts.', desc: 'Mock drives happen too late. No time to close gaps.', iconClass: 'bg-violet-950/50 text-violet-400 group-hover:bg-violet-500/20 group-hover:text-violet-500' },
              { title: 'Eligibility rules live in a spreadsheet nobody can explain.', desc: 'CGPA cutoffs, backlog limits, skill requirements — all opaque.', iconClass: 'bg-cyan-950/50 text-cyan-400 group-hover:bg-cyan-500/20 group-hover:text-cyan-500' },
              { title: 'Hiring runs across five tools and a WhatsApp group.', desc: 'No single governed flow from drive announcement to offer letter.', iconClass: 'bg-ember-950/50 text-ember-400 group-hover:bg-ember-500/20 group-hover:text-ember-500' },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="flex gap-4 p-6 bg-bg-1 border-hairline rounded-xl group"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center transition-colors ${item.iconClass}`}>
                  <span className="font-mono text-[10px] uppercase tracking-wider">{['01','02','03','04','05'][i]}</span>
                </div>
                <div>
                  <h3 className="text-h3 font-semibold ink-1 mb-1">{item.title}</h3>
                  <p className="text-body ink-2">{item.desc}</p>
                </div>
              </motion.div>
            ))}

            <motion.div
              className="mt-12 p-8 bg-bg-1 border-hairline rounded-xl text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-body ink-2 mb-4">A student claims:</p>
              <div className="inline-flex items-center gap-3 p-4 bg-bg-2 rounded-lg font-mono text-ink-1">
                <span className="text-ink-3">Proficient in</span>
                <ScrambleText finalText="SQL" className="text-ember-500 font-semibold" />
                <span className="text-ink-3">→</span>
                <Badge skillState={SkillState.VERIFIED} dot>SQL · Verified · 0.86</Badge>
              </div>
              <p className="text-small ink-3 mt-4">Evidence over claims. This is the pivot.</p>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="loop" className="relative section-padding container-main">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">03 / 08</span>
        <h2 className="text-h1 mb-16">PROVE → DIAGNOSE → REHEARSE → EXECUTE</h2>

        <div className="grid lg:grid-cols-[300px_1fr] gap-12">
          <div className="sticky top-24 lg:top-32">
            <div className="relative w-64 h-64 mx-auto">
              <svg viewBox="0 0 256 256" className="w-full h-full">
                <circle cx="128" cy="128" r="100" fill="none" stroke="var(--color-line)" strokeWidth="1" />
                {[
                  { label: 'PROVE', angle: -90, color: 'var(--color-info)' },
                  { label: 'DIAGNOSE', angle: 0, color: 'var(--color-pend)' },
                  { label: 'REHEARSE', angle: 90, color: 'var(--color-ember-500)' },
                  { label: 'EXECUTE', angle: 180, color: 'var(--color-ok)' },
                ].map((step, i) => (
                  <g key={i} transform={`rotate(${step.angle} 128 128)`}>
                    <circle cx="128" cy="28" r="12" fill={step.color} />
                    <text x="128" y="10" textAnchor="middle" className="font-mono text-[10px] uppercase tracking-[0.08em] ink-1">{step.label}</text>
                  </g>
                ))}
                <motion.path
                  d="M128 28 A100 100 0 0 1 228 128 A100 100 0 0 1 128 228 A100 100 0 0 1 28 128 A100 100 0 0 1 128 28"
                  fill="none"
                  stroke="var(--color-ember-500)"
                  strokeWidth="2"
                  strokeDasharray="10,10"
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  initial={{ pathLength: 0 } as any}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  animate={{ pathLength: 1 } as any}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                />
              </svg>
            </div>
            <p className="text-center text-small ink-3 mt-6">Results update student readiness</p>
          </div>

          <div className="space-y-10">
            {[
              { label: 'PROVE', desc: 'Verify what students actually know.', items: ['Evidence Intake', 'Contextual Verification', '5-State Skill Lifecycle', 'Proof-Carrying Resume'], color: 'info' },
              { label: 'DIAGNOSE', desc: 'Find the gap between claim, proof and demand.', items: ['JD Profiling', 'Three-Way Gap Diagnosis', 'Learning Path Planner', 'Readiness Update'], color: 'pend' },
              { label: 'REHEARSE', desc: 'Take the mock drive before the real one.', items: ['Mock-Drive Setup', 'Practical Viva / Mutation', 'Scoring & Reports', 'Appeals & Overrides'], color: 'ember' },
              { label: 'EXECUTE', desc: 'Shortlist, schedule, offer. One governed flow.', items: ['Recruiter Communication', 'Scoped Candidate Search', 'Shortlist & ApprovalGate', 'Interview Scheduling'], color: 'ok' },
            ].map((stage, i) => (
              <motion.div
                key={i}
                className="grid md:grid-cols-[1fr_2fr] gap-8 p-6 bg-bg-1 border-hairline rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="p-4 bg-bg-2 rounded-lg">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500">{stage.label}</span>
                  <p className="text-body ink-2 mt-2">{stage.desc}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {stage.items.map((item, j) => (
                    <Badge key={j} variant="mono" size="sm">{item}</Badge>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="evidence" className="relative section-padding container-main">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">04 / 08</span>
        <h2 className="text-h1 mb-16">Evidence-gated skills</h2>

        <div className="grid lg:grid-cols-5 gap-4">
          {[
            { state: 'CLAIMED', label: 'Claimed', desc: 'Student-asserted; zero corroborating artefacts', badgeClass: 'bg-slate-900/50 text-slate-400' },
            { state: 'OBSERVED', label: 'Observed', desc: 'Indirect signal; insufficient proof', badgeClass: 'bg-cyan-950/50 text-cyan-400' },
            { state: 'EVIDENCE_LINKED', label: 'Evidence-linked', desc: 'Structured artefacts with provenance hash', badgeClass: 'bg-amber-950/50 text-amber-400' },
            { state: 'VERIFIED', label: 'Verified', desc: 'Passed verification policy; confidence + expiry', badgeClass: 'bg-sage-950/50 text-sage-400' },
            { state: 'EXPIRED', label: 'Expired', desc: 'Triggers refresh prompt; history never deleted', badgeClass: 'bg-rose-950/50 text-rose-400' },
          ].map((item, i) => (
            <motion.div
              key={item.state}
              className="p-6 bg-bg-1 border-hairline rounded-xl text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${item.badgeClass}`}>
                <span className="font-mono text-[10px] uppercase tracking-wider">{['CLM','OBS','EVL','VER','EXP'][i]}</span>
              </div>
              <h3 className="text-h3 font-semibold ink-1 mb-2">{item.label}</h3>
              <p className="text-small ink-2">{item.desc}</p>
              {i === 2 && (
                <Button variant="ghost" size="sm" className="mt-4" disabled>
                  git push → Verified ✕
                </Button>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      <section id="wind-tunnel" className="relative section-padding container-main">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">05 / 08</span>
        <h2 className="text-h1 mb-8">Wind Tunnel teaser</h2>
        <p className="text-body ink-2 mb-12 max-w-2xl">Rehearse placement season in December, not after it.</p>

        <div className="aspect-video bg-bg-1 border-hairline rounded-xl overflow-hidden relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="flex justify-center gap-6 md:gap-8 mb-8 flex-wrap">
                {['DSA', 'SQL', 'REST', 'Git', 'Docker'].map((gate, i) => (
                  <div key={gate} className="flex flex-col items-center gap-2">
                    <div className="w-24 h-24 rounded-full border-2 border-line flex items-center justify-center relative">
                      <motion.div
                        className="w-3 h-3 rounded-full bg-ember-500"
                        animate={{ x: [0, 100, 0], opacity: [1, 0.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                      />
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{gate}</span>
                  </div>
                ))}
              </div>
              <Stat value={112} label="Eligible" prefix="240 → " size="xl" />
              <p className="text-small ink-3 mt-2">Click to open Wind Tunnel</p>
            </div>
          </div>
        </div>
      </section>

      <section id="trust" className="relative section-padding container-main">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">06 / 08</span>
        <h2 className="text-h1 mb-16">Trust and governance</h2>

        <div className="grid lg:grid-cols-3 gap-6 mb-16">
          {[
            { title: 'AI proposes', desc: 'Bounded LLM tasks draft plans, questions, emails. Never decides.', iconClass: 'bg-violet-950/50 text-violet-400' },
            { title: 'Rules decide', desc: 'Deterministic engines evaluate policy, compute cut-sets, check fairness.', iconClass: 'bg-sage-950/50 text-sage-400' },
            { title: 'Humans approve', desc: 'ApprovalGate requires authorised sign-off. SHA-256 ledger records it.', iconClass: 'bg-ember-950/50 text-ember-400' },
          ].map((lane, i) => (
            <motion.div
              key={i}
              className="p-6 bg-bg-1 border-hairline rounded-xl h-full"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${lane.iconClass}`}>
                <span className="font-mono text-[10px] uppercase tracking-wider">{['AI','RULES','HUMAN'][i]}</span>
              </div>
              <h3 className="text-h3 font-semibold ink-1 mb-2">{lane.title}</h3>
              <p className="text-body ink-2">{lane.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-bg-1 border-hairline rounded-xl p-8">
          <h3 className="text-h3 font-semibold ink-1 mb-6">Audit ledger — first six hashes</h3>
          <div className="font-mono text-[11px] space-y-1 text-ink-2 overflow-x-auto">
            {[
              '0000000000000000000000000000000000000000000000000000000000000000',
              'a3f2e1d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2',
              'b4e3d2c1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3',
              'c5f4e3d2a1b0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4',
              'd6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5',
              'e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6',
            ].map((hash, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-ink-3">{i + 1}.</span>
                <span className="text-sage-400">{hash.slice(0, 16)}…</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stats" className="relative section-padding container-main">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">07 / 08</span>
        <h2 className="text-h1 mb-16">By the numbers</h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: '56.35%', label: 'Graduate employability', source: 'India Skills Report 2026', dotColor: 'var(--color-info)' },
            { value: '32.92%', label: 'Polytechnic employability', source: 'India Skills Report 2026', dotColor: 'var(--color-amber-500)' },
            { value: '5', label: 'Skill states', source: 'CLAIMED → VERIFIED', dotColor: 'var(--color-sage-500)' },
            { value: '6', label: 'Deterministic engines', source: 'Policy, Cut-set, Plans, Fairness, Ledger, Credentials', dotColor: 'var(--color-violet-500)' },
            { value: '0', label: 'AI-code detectors used', source: 'Live repo-mutation & walkthroughs instead', dotColor: 'var(--color-rose-500)' },
            { value: '100%', label: 'Consequential actions audited', source: 'SHA-256 hash chain', dotColor: 'var(--color-ember-500)' },
            { value: '240', label: 'Students in cohort', source: 'Batch 2027, VPPCOE&VA', dotColor: 'var(--color-cyan-500)' },
            { value: '112', label: 'Currently eligible for Kestrel', source: 'Rule v1.3, snapshot S0', dotColor: 'var(--color-ok)' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              className="p-6 bg-bg-1 border-hairline rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stat.dotColor }} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-3">{['01','02','03','04','05','06','07','08'][i]}</span>
              </div>
              <Stat value={stat.value} label={stat.label} size="lg" />
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mt-2">{stat.source}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="cta" className="relative section-padding container-main text-center">
        <div className="max-w-2xl mx-auto">
          <div className="absolute inset-0 -z-10 opacity-20" aria-hidden="true">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-ember-500/10 blur-[150px]" />
          </div>
          <h2 className="text-h1 mb-6">Ready to see it work?</h2>
          <p className="text-body ink-2 mb-10">Launch the live demo and walk through the full placement loop — from evidence to offer.</p>
          <Button size="lg" magnetic onClick={() => window.location.href = '/app'}>
            Launch live demo
            <span className="ml-2 font-mono text-[11px]">→</span>
          </Button>
        </div>
      </section>

      <footer className="border-t border-line py-12 container-main">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col gap-1 text-small ink-3">
            <p>npm_irritated</p>
            <p>Vasantdada Patil Pratishthan's College of Engineering &amp; Visual Arts</p>
            <p>Quasar 5.0 — Hack the Space</p>
          </div>
          <div className="text-small ink-3 text-center md:text-right">
            <p>Prototype disclosure: BUILT — UI flows run for real in-browser. LIMITED — Curated JDs, sandboxed code. SIMULATED — Email replies, forecasts, accreditation export.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function ScrambleText({ finalText, className }: { finalText: string; className?: string }) {
  const [text, setText] = React.useState('');
  const [resolved, setResolved] = React.useState(false);

  React.useEffect(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let iterations = 0;
    const maxIterations = 15;

    const interval = setInterval(() => {
      if (iterations >= maxIterations) {
        setText(finalText);
        setResolved(true);
        clearInterval(interval);
        return;
      }

      setText(
        finalText
          .split('')
          .map((c, i) => (i < iterations ? finalText[i] : chars[Math.floor(Math.random() * chars.length)]))
          .join('')
      );
      iterations++;
    }, 50);

    return () => clearInterval(interval);
  }, [finalText]);

  return <span className={clsx('font-mono', className)}>{resolved ? finalText : text}</span>;
}