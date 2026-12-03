'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ChevronRight, Zap, Shield, Database, GitBranch, Users, FileText, Calendar, ShieldCheck, BarChart, ExternalLink, X, Zap as ZapIcon, Server, Globe, Key, Lock, Hash, Pause } from 'lucide-react';
import { ScrollProgress } from '@/components/fx/ScrollProgress';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';

const ENGINES = [
  {
    id: 1,
    title: 'Evidence Passport',
    color: 'var(--color-info)',
    icon: Shield,
    inputs: ['Student Evidence (GitHub, uploads, certificates)', 'Mentor Attestations', 'Consent Grants'],
    outputs: ['Evidence Intake', 'Contextual Verification (walkthrough, code mutation, viva)', '5-State Skill Lifecycle', 'Proof-Carrying Resume (Ed25519-signed W3C VC)'],
    tech: ['tree-sitter', 'Ed25519', 'W3C VC'],
    humanControl: 'Mentor attestation, viva panels, officer approval',
    description: 'Evidence Intake, Consent & Access Grants (revocable, cascade on revoke), Contextual Verification, 5-State Skill Lifecycle, Proof-Carrying Resume',
  },
  {
    id: 2,
    title: 'Demand & Gap Engine',
    color: 'var(--color-pend)',
    icon: ZapIcon,
    inputs: ['Job Descriptions (recruiter roles, JD docs, email)', 'Skill Taxonomies (ESCO, O*NET, NSQF)', 'Cohort Verified Skills'],
    outputs: ['JD Profiling Agent', 'Taxonomy Mapping', 'Demand Analysis', 'Three-Way Gap Diagnosis', 'Learning Path Planner', 'Readiness Update'],
    tech: ['d3-sankey', 'ESCO/O*NET/NSQF mapping'],
    humanControl: 'Officer confirms extracted skills, approves learning paths',
    description: 'JD Profiling Agent, Taxonomy Mapping, Demand Analysis, Three-Way Gap Diagnosis, Learning Path Planner, Readiness Update',
  },
  {
    id: 3,
    title: 'Assessment Engine',
    color: 'var(--color-ember-500)',
    icon: GitBranch,
    inputs: ['Learning Path Tasks', 'Mock Drive Blueprints', 'Question Bank & Rubrics'],
    outputs: ['Mock-Drive Setup', 'Practical Viva / Mutation (isolated code execution)', 'Scoring & Reports', 'Question Appeal Queue'],
    tech: ['Sandboxed execution', 'Partial test-case scoring'],
    humanControl: 'Officer approves AI-drafted questions, publishes blueprint versions',
    description: 'Mock-Drive Setup, Practical Viva / Mutation, Scoring & Reports',
  },
  {
    id: 4,
    title: 'Policy & Wind Tunnel',
    color: 'var(--color-ok)',
    icon: Database,
    inputs: ['Institution Policies (eligibility rules, rubrics, quotas)', 'Cohort & Tenant Data', 'Verified Skills'],
    outputs: ['Policy-as-Code (versioned JSON rule AST)', 'Eligibility Evaluation (deterministic, explainable)', 'Counterfactual Explanation', 'Cut-Set Wind Tunnel', 'Decision Outputs', 'Appeals & Overrides'],
    tech: ['CP-SAT (simulated)', 'Deterministic policy evaluator'],
    humanControl: 'Officer publishes policy versions, approves Wind Tunnel plans',
    description: 'Policy-as-Code, Eligibility Evaluation, Counterfactual Explanation, Cut-Set Wind Tunnel, Decision Outputs, Appeals & Overrides',
  },
  {
    id: 5,
    title: 'Placement Orchestrator',
    color: 'var(--color-ember-500)',
    icon: Users,
    inputs: ['Recruiter Communication', 'Candidate Search (scoped, evidence-backed)', 'Drive Calendar & Slots'],
    outputs: ['Recruiter Communication', 'Scoped Candidate Search', 'Shortlist & ApprovalGate', 'Interview Scheduling (OR-Tools CP-SAT)', 'Offers & Outcomes'],
    tech: ['OR-Tools CP-SAT', 'Email parser', 'Calendar sync'],
    humanControl: 'Officer confirms schedule, approves shortlist moves, manages offers',
    description: 'Recruiter Communication, Candidate Search, Shortlist & ApprovalGate, Interview Scheduling, Offers & Outcomes',
  },
  {
    id: 6,
    title: 'Trust & Intelligence',
    color: 'var(--color-block)',
    icon: Lock,
    inputs: ['All Engine Outputs', 'Consent Events', 'Policy Changes'],
    outputs: ['Tenant Isolation (PostgreSQL RLS)', 'Audit Ledger (SHA-256 hash chain)', 'Fairness Checks (cohort-level)', 'Early-Support Review'],
    tech: ['@noble/hashes', 'PostgreSQL RLS', '4/5ths rule'],
    humanControl: 'Officer reviews fairness failures, approves exceptions',
    description: 'Tenant Isolation, Audit Ledger, Fairness Checks, Early-Support Review',
  },
];

const FLOW_CAPTIONS = [
  'The verified skills are sent to the demand layer',
  'Readiness gaps shape mock-drive design',
  'Based on the assessment results, evaluate policy and simulate',
  'The Wind Tunnel shows which rule changes affect which students',
  'The entire result from each layer is logged and sent for human approval',
];

const DATA_SOURCES = [
  'Student Evidence (GitHub, uploads, certificates)',
  'Mentor Attestations',
  'Job Descriptions (recruiter roles, JD docs, email)',
  'Skill Taxonomies (ESCO, O*NET, NSQF)',
  'Institution Policies (eligibility rules, rubrics, quotas)',
  'Cohort & Tenant Data (profiles, consent, roles)',
  'Calendar & Email (optional)',
];

const OUTPUTS = [
  'Student Workspace',
  'T&P Officer Console',
  'Recruiter Workspace',
  'Reports & Exports (PDF / CSV / accreditation)',
];

const HUMAN_VALIDATION = [
  'T&P Officers',
  'Assessors',
  'Mentors',
];

const EXTERNAL_SYSTEMS = [
  'GitHub',
  'Email',
  'Calendar',
  'ESCO / O*NET / NSQF feeds',
];

const TECH_STACK = {
  frontend: ['Next.js', 'TypeScript', 'React 18', 'Tailwind CSS', 'Motion', 'GSAP', 'Three.js', 'D3'],
  backend: ['FastAPI', 'Pydantic', 'SQLAlchemy', 'PostgreSQL + RLS', 'Redis + RQ', 'LangGraph'],
  ai: ['Bounded LLM tasks', 'ApprovalGate', 'LangGraph (not LangChain)'],
  analysis: ['tree-sitter', 'AST parsing'],
  scheduling: ['Google OR-Tools CP-SAT'],
  trust: ['Ed25519', 'W3C VC', 'SHA-256'],
};

export default function ArchitecturePage() {
  const [hoveredEngine, setHoveredEngine] = useState<number | null>(null);
  const [selectedEngine, setSelectedEngine] = useState<number | null>(null);
  const [showDataFlow, setShowDataFlow] = useState(false);
  const [flowStep, setFlowStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showDataFlow) {
      const interval = setInterval(() => {
        setFlowStep(prev => (prev + 1) % (FLOW_CAPTIONS.length + 2));
      }, 2000);
      return () => clearInterval(interval);
    } else {
      setFlowStep(0);
    }
  }, [showDataFlow]);

  return (
    <div className="min-h-screen bg-bg-0">
      <ScrollProgress />
      <div className="container-main py-20 lg:py-32">
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-4 block">Technical Architecture</span>
          <h1 className="text-display-xl mb-6">AXIOM CORE · Placement Operating System</h1>
          <p className="text-body ink-2 max-w-3xl">Interactive schematic of the six deterministic engines, data flows, and human control points. Hover an engine for details, click to expand.</p>
        </motion.div>

        <div className="relative">
          <div className="grid lg:grid-cols-[1fr_2fr_1fr] gap-8 items-start">
            <div className="space-y-4">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Data Sources & Inputs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {DATA_SOURCES.map((source, i) => (
                      <motion.div
                        key={i}
                        className="p-3 bg-bg-1 border-hairline rounded-lg text-small"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-1">{source}</p>
                        <p className="text-ink-2">Consent-checked, tenant-scoped, canonical records</p>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="relative">
              <div className="flex flex-col items-center gap-4">
                {ENGINES.map((engine, i) => (
                  <motion.div
                    key={engine.id}
                    className={`w-full max-w-2xl p-4 bg-bg-1 border-hairline rounded-xl relative transition-all duration-300 ${hoveredEngine === engine.id ? 'border-ember-500/30 shadow-lg shadow-ember-500/10 scale-[1.02] z-10' : ''} ${selectedEngine === engine.id ? 'ring-2 ring-ember-500' : ''}`}
                    onMouseEnter={() => setHoveredEngine(engine.id)}
                    onMouseLeave={() => setHoveredEngine(null)}
                    onClick={() => setSelectedEngine(selectedEngine === engine.id ? null : engine.id)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${engine.color}20` }}>
                        <engine.icon className="w-5 h-5" style={{ color: engine.color }} />
                      </div>
                      <div>
                        <h3 className="font-semibold ink-1">{engine.title}</h3>
                        <Badge variant="mono" size="sm">Engine {engine.id}</Badge>
                      </div>
                    </div>

                    <p className="text-small ink-2 mb-3">{engine.description}</p>

                    {selectedEngine === engine.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 space-y-4"
                      >
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-2">Inputs</p>
                            <ul className="space-y-1 text-small ink-2">
                              {engine.inputs.map((input, j) => (
                                <li key={j} className="flex items-center gap-2"><Hash className="w-3 h-3" /> {input}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-2">Outputs</p>
                            <ul className="space-y-1 text-small ink-2">
                              {engine.outputs.map((output, j) => (
                                <li key={j} className="flex items-center gap-2"><ChevronRight className="w-3 h-3" /> {output}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-2">Tech Stack</p>
                          <div className="flex flex-wrap gap-2">
                            {engine.tech.map((t, j) => (
                              <Badge key={j} variant="mono" size="sm">{t}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="p-3 bg-bg-2 rounded-lg border border-line">
                          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ember-500 mb-1">Human Control Point</p>
                          <p className="text-small ink-2">{engine.humanControl}</p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); }} iconRight={<ExternalLink />}>Open in /app</Button>
                      </motion.div>
                    )}

                    {i < ENGINES.length - 1 && (
                      <motion.div
                        className="absolute left-1/2 -translate-x-1/2 -top-4 w-px h-4 bg-line"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: showDataFlow && flowStep > i + 1 ? 1 : 0.3 }}
                        transition={{ duration: 0.5 }}
                      >
                        <motion.div
                          className="w-2 h-2 rounded-full bg-ember-500 absolute left-1/2 -translate-x-1/2 top-1/2"
                          animate={{ opacity: showDataFlow && flowStep === i + 1 ? 1 : 0, scale: showDataFlow && flowStep === i + 1 ? 1.5 : 1 }}
                          transition={{ duration: 1, repeat: Infinity }}
                        />
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Outputs & Human Validation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-3">Outputs</p>
                    <div className="flex flex-wrap gap-2">
                      {OUTPUTS.map((o, i) => (
                        <Badge key={i} variant="mono" size="sm">{o}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-3">Human Validation</p>
                    <div className="flex flex-wrap gap-2">
                      {HUMAN_VALIDATION.map((h, i) => (
                        <Badge key={i} variant="mono" size="sm">{h}: review, verify, approve</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 mb-3">External Systems</p>
                    <div className="flex flex-wrap gap-2">
                      {EXTERNAL_SYSTEMS.map((e, i) => (
                        <Badge key={i} variant="mono" size="sm">{e}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tech Stack</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowDataFlow(!showDataFlow)} iconLeft={showDataFlow ? <Pause /> : <ZapIcon />}>
                  {showDataFlow ? 'Pause' : 'Show'} Data Flow
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(TECH_STACK).map(([category, items]) => (
                  <div key={category} className="p-4 bg-bg-1 border-hairline rounded-lg">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ember-500 mb-3">{category}</p>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item, i) => (
                        <Badge key={i} variant="mono" size="sm">{item}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-bg-1 border-hairline rounded-lg border-ember-500/30">
                <p className="font-semibold ink-1 mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-ember-500" />
                  Every consequential action is written to a SHA-256 hash-chained audit ledger. AI only proposes; authorized people approve.
                </p>
                <p className="text-small ink-2">Hash chain: genesis → tenant → actor → action → canonical_json(payload) → timestamp. Tamper-evident by design.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}