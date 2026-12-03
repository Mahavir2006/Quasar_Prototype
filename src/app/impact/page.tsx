'use client';

import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Users, Briefcase, Shield, Globe, TrendingUp, Target, Zap, BarChart, DollarSign, Leaf, ArrowRight, Check, X, Shield as ShieldIcon, Hash, GraduationCap, Building2, LineChart, PieChart } from 'lucide-react';
import { ScrollProgress } from '@/components/fx/ScrollProgress';
import { Stat } from '@/components/ui/Stat';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Gauge } from '@/components/charts/Gauge';
import { Histogram } from '@/components/charts/Histogram';
import { RingProgress } from '@/components/charts/RingProgress';

const METRICS = [
  {
    id: 'verified-skill-coverage',
    label: 'Verified Skill Coverage',
    formula: 'Σ Verified Skills / Σ Required Skills per Role',
    baseline: 0.34,
    projected: 0.68,
    unit: '%',
    description: 'Percentage of required skills that are verified across the cohort',
  },
  {
    id: 'skill-gap-closure-rate',
    label: 'Skill-Gap Closure Rate',
    formula: 'Gaps Closed / Gaps Identified per Cycle',
    baseline: 0.18,
    projected: 0.52,
    unit: '%',
    description: 'Rate at which identified skill gaps are resolved through learning paths',
  },
  {
    id: 'shortlist-to-offer',
    label: 'Shortlist-to-Offer Ratio',
    formula: 'Offers Extended / Candidates Shortlisted',
    baseline: 0.12,
    projected: 0.28,
    unit: '%',
    description: 'Conversion from recruiter shortlist to formal offer',
  },
  {
    id: 'time-to-shortlist',
    label: 'Time-to-Shortlist',
    formula: 'Days from Drive Launch to First Shortlist',
    baseline: 28,
    projected: 11,
    unit: 'days',
    description: 'Calendar days from drive announcement to first shortlist action',
  },
  {
    id: 'recruiter-engagement',
    label: 'Recruiter Engagement Score',
    formula: 'Weighted: Searches + Views + Shortlists + Offers',
    baseline: 42,
    projected: 78,
    unit: '/100',
    description: 'Composite score of recruiter platform activity',
  },
];

const AUDIENCES = [
  {
    icon: GraduationCap,
    label: 'Students',
    color: 'var(--color-info)',
    outcomes: [
      'Dynamic Skill Passport with evidence trail',
      '1-click W3C VC résumé with QR verification',
      '3-way gap roadmap (Student vs Role vs Institution)',
      'Appeals with deterministic counterfactuals',
    ],
  },
  {
    icon: Briefcase,
    label: 'T&P Officers',
    color: 'var(--color-pend)',
    outcomes: [
      'Pre-season Wind Tunnel rehearsal',
      'Clash-free drive scheduling (OR-Tools CP-SAT)',
      '1-click NAAC/NIRF export with metric definitions',
      'Early-support signals (internal, officer-reviewed)',
    ],
  },
  {
    icon: Users,
    label: 'Recruiters',
    color: 'var(--color-ok)',
    outcomes: [
      'Officer-approved verified-skill search',
      'Explicit Match Reason Codes (no secret scores)',
      'Evidence-backed candidate profiles',
      'Access-logged views (visible to students)',
    ],
  },
  {
    icon: Building2,
    label: 'Institutions',
    color: 'var(--color-ember-500)',
    outcomes: [
      'Unified Metric Dictionary with formulas',
      '4/5ths fairness monitoring across pathways',
      'RLS isolation with leak probe verification',
      'Paperless W3C credentials',
    ],
  },
];

const KEY_OUTCOMES = [
  {
    icon: Target,
    title: 'Polytechnic Parity Focus',
    metric: '32.92% → 55%+',
    desc: 'Polytechnic employability baseline (India Skills Report 2026) bridged via NSQF Artifact Viva + Mentor Co-Sign',
    color: 'var(--color-info)',
  },
  {
    icon: Zap,
    title: 'Cut-Set ROI',
    metric: '10.8h vs 53.3h',
    desc: 'Plan A: 10.8 hours per newly eligible vs Generic webinar: 53.3 hours (fixture data)',
    color: 'var(--color-ember-500)',
  },
  {
    icon: ShieldIcon,
    title: 'Zero AI-Code Detectors',
    metric: '0',
    desc: 'Live repo-mutation and walkthroughs instead of probabilistic AI detection',
    color: 'var(--color-ok)',
  },
  {
    icon: Hash,
    title: '100% Actions Audited',
    metric: 'SHA-256 Chain',
    desc: 'Every consequential action recorded in tamper-evident hash chain',
    color: 'var(--color-block)',
  },
];

const SCALABILITY_PHASES = [
  {
    phase: 'College Pilot',
    timeline: 'Q1–Q2 2027',
    desc: 'Single-college rollout at VPPCOE, zero static PDF migration',
    metrics: ['240 students', '6 drives', '1 tenant'],
    color: 'var(--color-info)',
  },
  {
    phase: 'University',
    timeline: 'H2 2027',
    desc: 'Hierarchical roles, consolidated cross-college KPIs',
    metrics: ['5+ colleges', 'Unified dashboard', 'Shared question bank'],
    color: 'var(--color-pend)',
  },
  {
    phase: 'Multi-College',
    timeline: '2028+',
    desc: 'PostgreSQL RLS isolation, per-tenant keys, leak tests',
    metrics: ['50+ colleges', 'RLS verified', 'Cross-tenant analytics'],
    color: 'var(--color-ok)',
  },
];

const SEE_PANELS = [
  {
    icon: Users,
    title: 'Social — Equity & Fairness',
    items: [
      '4/5ths rule monitoring across pathways, departments, gender',
      'DPDP Under-18 safeguard mode (behavioural tracking hard-disabled)',
      'Polytechnic parity via NSQF Artifact Viva + Mentor Co-Sign',
      'Appealable deterministic rules — no opaque ML decisions',
    ],
    color: 'var(--color-info)',
  },
  {
    icon: DollarSign,
    title: 'Economic — Targeted Training ROI',
    items: [
      'Cut-Set Wind Tunnel: 10.8h per newly eligible vs 53.3h generic',
      'Admin efficiency: clash-free scheduling, 1-click accreditation exports',
      'Recruiter engagement: verified-skill search reduces screening time',
      'Business model: Institution SaaS by student band/tier, no pay-to-rank',
    ],
    color: 'var(--color-pend)',
  },
  {
    icon: Leaf,
    title: 'Environmental — Paperless & Virtual',
    items: [
      'W3C Verifiable Credentials replace paper certificates',
      'Virtual pre-screening reduces travel for mock drives',
      'Digital audit ledger eliminates paper trails',
      'Cloud-native architecture optimizes resource utilization',
    ],
    color: 'var(--color-ok)',
  },
];

const BUSINESS_MODEL = {
  valueProp: 'Placement Operating System that turns unverified claims into auditable, verified skills — reducing hiring risk for recruiters and placement burden for institutions.',
  revenue: [
    'Institution SaaS: per-student band/tier pricing',
    'Onboarding & integrations (GitHub, LMS, ERP)',
    'Premium analytics (demand forecasting, cohort benchmarking)',
    'Recruiter plans: verified-skill search, zero pay-to-rank',
  ],
  usps: [
    'Evidence-gated skills (5-state lifecycle)',
    'Closed loop: Prove → Diagnose → Rehearse → Execute',
    'Appealable deterministic rules (counterfactuals)',
    'Cut-Set Wind Tunnel (policy rehearsal)',
  ],
};

export default function ImpactPage() {
  return (
    <div className="min-h-screen bg-bg-0">
      <ScrollProgress />
      <div className="container-main py-20 lg:py-32">
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">Impact & Outcomes</span>
          <h1 className="text-display-xl mb-6">Measurable Change for Every Stakeholder</h1>
          <p className="text-body ink-2 max-w-3xl mx-auto">All figures labelled <span className="font-mono text-ember-500">synthetic baseline / projected</span> — never guaranteed outcomes.</p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-6 mb-16">
          {AUDIENCES.map((audience, i) => (
            <motion.div
              key={audience.label}
              className="p-6 bg-bg-1 border-hairline rounded-xl h-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: `${audience.color}20` }}>
                <audience.icon className="w-6 h-6" style={{ color: audience.color }} />
              </div>
              <h3 className="text-h3 font-semibold ink-1 mb-4">{audience.label}</h3>
              <ul className="space-y-3">
                {audience.outcomes.map((outcome, j) => (
                  <li key={j} className="flex items-start gap-3 text-body ink-2">
                    <Check className="w-5 h-5 flex-shrink-0" style={{ color: audience.color }} />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="mb-16">
          <h2 className="text-display-l mb-10">Key Outcomes</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {KEY_OUTCOMES.map((outcome, i) => (
              <motion.div
                key={outcome.title}
                className="p-6 bg-bg-1 border-hairline rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: `${outcome.color}20` }}>
                  <outcome.icon className="w-6 h-6" style={{ color: outcome.color }} />
                </div>
                <p className="font-mono text-3xl font-semibold ink-1 mb-2">{outcome.metric}</p>
                <h3 className="text-h3 font-semibold ink-1 mb-2">{outcome.title}</h3>
                <p className="text-body ink-2">{outcome.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-display-l mb-10">Scalability Roadmap</h2>
          <div className="space-y-6">
            {SCALABILITY_PHASES.map((phase, i) => (
              <motion.div
                key={phase.phase}
                className="relative p-6 bg-bg-1 border-hairline rounded-xl flex items-center gap-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex-shrink-0 w-40 text-center">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-1">{phase.timeline}</p>
                  <p className="text-h3 font-semibold ink-1" style={{ color: phase.color }}>{phase.phase}</p>
                </div>
                <div className="flex-1">
                  <p className="text-body ink-2 mb-3">{phase.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {phase.metrics.map((m, j) => (
                      <Badge key={j} variant="mono" size="sm">{m}</Badge>
                    ))}
                  </div>
                </div>
                {i < SCALABILITY_PHASES.length - 1 && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-px bg-line" />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-display-l mb-10">Social · Economic · Environmental</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {SEE_PANELS.map((panel, i) => (
              <motion.div
                key={panel.title}
                className="p-6 bg-bg-1 border-hairline rounded-xl h-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: `${panel.color}20` }}>
                  <panel.icon className="w-6 h-6" style={{ color: panel.color }} />
                </div>
                <h3 className="text-h3 font-semibold ink-1 mb-4">{panel.title}</h3>
                <ul className="space-y-3">
                  {panel.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-3 text-body ink-2">
                      <Check className="w-5 h-5 flex-shrink-0" style={{ color: panel.color }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-display-l mb-10">Unified Metric Dictionary</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {METRICS.map((metric, i) => (
              <motion.div
                key={metric.id}
                className="p-6 bg-bg-1 border-hairline rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-h3 font-semibold ink-1">{metric.label}</h3>
                  <Badge variant="mono" size="sm">Projected</Badge>
                </div>
                <div className="flex items-baseline gap-2 mb-3">
                  <Stat value={Math.round(metric.projected * (metric.unit === '%' ? 100 : 1))} suffix={metric.unit} size="xl" />
                  <Badge variant="mono" size="sm" className="ml-2">Baseline: {Math.round(metric.baseline * (metric.unit === '%' ? 100 : 1))}{metric.unit}</Badge>
                </div>
                <p className="text-small ink-2 mb-3">{metric.description}</p>
                <p className="font-mono text-[10px] text-ink-3">Formula: {metric.formula}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-display-l mb-10">Business Model & USPs</h2>
          <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Value Proposition</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-body ink-2 mb-6">{BUSINESS_MODEL.valueProp}</p>
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ember-500 mb-2">Revenue Streams</p>
                    <ul className="space-y-1 text-body ink-2">
                      {BUSINESS_MODEL.revenue.map((r, i) => (
                        <li key={i} className="flex items-start gap-2"><ArrowRight className="w-4 h-4 flex-shrink-0 text-ember-500" /> {r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ember-500 mb-2">USPs</p>
                    <ul className="space-y-1 text-body ink-2">
                      {BUSINESS_MODEL.usps.map((u, i) => (
                        <li key={i} className="flex items-start gap-2"><ArrowRight className="w-4 h-4 flex-shrink-0 text-ember-500" /> {u}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prototype Scope</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-bg-2 rounded-lg">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ok mb-1">BUILT</p>
                  <p className="text-small ink-2">UI flows: profile, consent, eligibility, appeals, audit ledger, signing and hashing run for real in-browser</p>
                </div>
                <div className="p-4 bg-bg-2 rounded-lg">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-pend mb-1">LIMITED</p>
                  <p className="text-small ink-2">Curated JDs, sandboxed code</p>
                </div>
                <div className="p-4 bg-bg-2 rounded-lg">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-info mb-1">SIMULATED</p>
                  <p className="text-small ink-2">Email replies, forecasts, accreditation export, sandbox execution, CP-SAT scheduling</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <footer className="border-t border-line py-12 text-center">
          <p className="text-small ink-3">npm_irritated · Vasantdada Patil Pratishthan's College of Engineering & Visual Arts · Quasar 5.0 — Hack the Space</p>
          <p className="text-small ink-3 mt-2">Prototype disclosure: BUILT / LIMITED / SIMULATED — Never claim legal certification or guaranteed placement outcomes.</p>
        </footer>
      </div>
    </div>
  );
}