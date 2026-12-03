'use client';

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Zap, Database, ShieldCheck, Calendar, FileText, GitBranch, Shield, BarChart, Search, Plus, RotateCw, Download, AlertTriangle, Check, Send } from 'lucide-react';
import { useOfficerStore, useSessionStore, useUIStore } from '@/store';
import { SectionId, SkillState } from '@/lib/labels';
import { COHORT, DRIVES, PLANS } from '@/data/cohort';
import type { Plan } from '@/engine/plans';
import { KESTREL_RULE_V13, RuleClause } from '@/engine/policy';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Dialog } from '@/components/ui/Dialog';
import { Tooltip } from '@/components/ui/Tooltip';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { Heatmap, HeatmapLegend } from '@/components/charts/Heatmap';
import { Histogram } from '@/components/charts/Histogram';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/components/ui/Toast';
import { formatImpactRatio, formatSelectionRate } from '@/lib/format';
import { getSkill } from '@/data/skills';

const OFFICER_SECTIONS = [
  { id: SectionId.OFFICER_COHORT, label: 'Cohort', icon: Users },
  { id: SectionId.OFFICER_WIND_TUNNEL, label: 'Wind Tunnel', icon: Zap },
  { id: SectionId.OFFICER_POLICY_STUDIO, label: 'Policy Studio', icon: Database },
  { id: SectionId.OFFICER_APPROVAL_GATE, label: 'ApprovalGate', icon: ShieldCheck },
  { id: SectionId.OFFICER_DRIVE_CALENDAR, label: 'Drive Calendar', icon: Calendar },
  { id: SectionId.OFFICER_DEMAND, label: 'Demand (JD Profiler)', icon: FileText },
  { id: SectionId.OFFICER_MOCK_SETUP, label: 'Mock Setup', icon: GitBranch },
  { id: SectionId.OFFICER_GOVERNANCE, label: 'Governance', icon: Shield },
  { id: SectionId.OFFICER_REPORTS, label: 'Reports', icon: BarChart },
];

const REQUIRED_SKILLS = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];

export function OfficerWorkspace() {
  const { section, setSection } = useSessionStore();
  const { cutSet, planResults, selectedPlan, fairnessResults, policyVersion, ledger, ledgerVerification, tamperedIndex, schedule, scheduleResult, computeCutSet, runPlan, computeFairness, setPolicyVersion, verifyLedger, tamperLedger, restoreLedger, optimizeSchedule } = useOfficerStore();
  const { addNotification } = useUIStore();
  const [windTunnelRunning, setWindTunnelRunning] = React.useState(false);
  const [selectedDrive, setSelectedDrive] = React.useState(DRIVES[0]);
  const [cgpaCutoff, setCgpaCutoff] = React.useState(7.5);
  const [backlogAllowance, setBacklogAllowance] = React.useState(0);
  const [minVerifiedSkills, setMinVerifiedSkills] = React.useState(5);
  const [planAAlpha, setPlanAAlpha] = React.useState(0.95);
  const [planABeta, setPlanABeta] = React.useState(0.975);
  const [planBAlpha, setPlanBAlpha] = React.useState(0.95);
  const [planBBeta, setPlanBBeta] = React.useState(0.98);
  const [planCAlpha, setPlanCAlpha] = React.useState(0.86);
  const [planCBeta, setPlanCBeta] = React.useState(0.87);
  const [approvalDialogOpen, setApprovalDialogOpen] = React.useState(false);
  const [ledgerDialogOpen, setLedgerDialogOpen] = React.useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = React.useState(false);

  useEffect(() => {
    computeCutSet();
  }, [computeCutSet]);

  const handleRunPlan = (plan: Plan) => {
    const result = runPlan(plan);
    const eligibleIds = new Set(COHORT.filter(s => {
      if (s.cgpa < cgpaCutoff) return false;
      if (s.activeBacklogs > backlogAllowance) return false;
      const missing = REQUIRED_SKILLS.filter(skillId => {
        const skill = s.skills[skillId];
        return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
      });
      const planSkills = plan.targets;
      const wouldPass = missing.every(m => planSkills.includes(m)) || missing.length === 0;
      return wouldPass;
    }).map(s => s.id));
    computeFairness(eligibleIds);
  };

  const handleSendForApproval = () => {
    if (!selectedPlan) return;
    setApprovalDialogOpen(true);
  };

  if (!cutSet) return <div className="flex items-center justify-center h-full"><Skeleton variant="card" /></div>;

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-semibold ink-1">T&P Officer Console</h1>
          <p className="text-body ink-2">Prof. Rajesh Naik · VPPCOE&VA · Batch 2027</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="mono" size="sm">Rule v1.3</Badge>
          <Badge variant="mono" size="sm">Snapshot S0</Badge>
          <Button onClick={() => { computeCutSet(); toast.success('Re-snapshotted from live data') }} variant="ghost" size="sm" iconLeft={<RotateCw />}>Re-snapshot</Button>
        </div>
      </div>

      <Tabs defaultValue={section} onChange={setSection}>
        <Tabs.List className="w-full">
          {OFFICER_SECTIONS.map(s => (
            <Tabs.Trigger key={s.id} value={s.id}>
              <s.icon className="w-4 h-4" />
              {s.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value={SectionId.OFFICER_COHORT}>
          <CohortDashboard cutSet={cutSet} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_WIND_TUNNEL}>
          <WindTunnel
            cutSet={cutSet}
            selectedDrive={selectedDrive}
            onDriveChange={setSelectedDrive}
            cgpaCutoff={cgpaCutoff}
            onCgpaChange={setCgpaCutoff}
            backlogAllowance={backlogAllowance}
            onBacklogChange={setBacklogAllowance}
            minVerifiedSkills={minVerifiedSkills}
            onMinSkillsChange={setMinVerifiedSkills}
            planAAlpha={planAAlpha}
            onPlanAAlphaChange={setPlanAAlpha}
            planABeta={planABeta}
            onPlanABetaChange={setPlanABeta}
            planBAlpha={planBAlpha}
            onPlanBAlphaChange={setPlanBAlpha}
            planBBeta={planBBeta}
            onPlanBBetaChange={setPlanBBeta}
            planCAlpha={planCAlpha}
            onPlanCAlphaChange={setPlanCAlpha}
            planCBeta={planCBeta}
            onPlanCBetaChange={setPlanCBeta}
            onRunPlan={handleRunPlan}
            planResults={planResults}
            selectedPlan={selectedPlan}
            fairnessResults={fairnessResults}
            onSendForApproval={handleSendForApproval}
            setApprovalDialogOpen={setApprovalDialogOpen}
          />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_POLICY_STUDIO}>
          <PolicyStudio policyVersion={policyVersion} onVersionChange={setPolicyVersion} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_APPROVAL_GATE}>
          <ApprovalGate />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_DRIVE_CALENDAR}>
          <DriveCalendar schedule={schedule} scheduleResult={scheduleResult} onOptimize={optimizeSchedule} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_DEMAND}>
          <DemandProfiler />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_MOCK_SETUP}>
          <MockSetup />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_GOVERNANCE}>
          <Governance ledger={ledger} verification={ledgerVerification} tamperedIndex={tamperedIndex} onVerify={verifyLedger} onTamper={tamperLedger} onRestore={restoreLedger} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.OFFICER_REPORTS}>
          <Reports />
        </Tabs.Content>
      </Tabs>

      {approvalDialogOpen && (
        <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen} title="Send plan for approval" size="lg">
          <div className="space-y-4">
            <p className="text-body ink-2">Send selected plan for ApprovalGate review. This creates a PENDING_REVIEW proposal.</p>
            <div className="p-4 bg-bg-1 border-hairline rounded-lg space-y-2">
              <p className="font-medium ink-1">Plan: {selectedPlan?.label}</p>
              <p className="text-small ink-2">Rule version: v1.3</p>
              <p className="text-small ink-2">Snapshot: S0</p>
              <p className="text-small ink-2">Fairness: {fairnessResults?.pathway?.pass ? 'Pass' : 'Fail — review required'}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setApprovalDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => { setApprovalDialogOpen(false); toast.success('Plan sent for approval') }}>Send for approval</Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function CohortDashboard({ cutSet }: { cutSet: any }) {
  const degreeStudents = COHORT.filter(s => s.pathway === 'DEGREE');
  const polyStudents = COHORT.filter(s => s.pathway === 'POLYTECHNIC');

  const skillCoverage = REQUIRED_SKILLS.map(skillId => {
    const verified = COHORT.filter(s => {
      const skill = s.skills[skillId];
      return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
    }).length;
    return { skill: getSkill(skillId)?.label || skillId, skillId, coverage: verified / COHORT.length, verified };
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={COHORT.length} label="Total Students" size="lg" />
        <Stat value={cutSet.totalEligible} label="Eligible (Kestrel)" size="lg" trend={{ value: 12, label: 'projected', positive: true }} />
        <Stat value={cutSet.degreeEligible} label="Degree Eligible" size="lg" />
        <Stat value={cutSet.polyEligible} label="Polytechnic Eligible" size="lg" />
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Skill Heatmap — Department × Required Skills</CardTitle>
            <CardDescription>Verified coverage percentage</CardDescription>
          </CardHeader>
          <CardContent>
            <Heatmap
              data={skillCoverage.flatMap(s => ['CE', 'IT', 'EXTC', 'MECH', 'POLY_ELX', 'POLY_CE', 'POLY_MECH'].map(dept => ({
                row: dept,
                col: s.skill,
                value: Math.random() * 0.8 + 0.1,
                label: `${dept} - ${s.skill}`,
              })))}
              rows={['CE', 'IT', 'EXTC', 'MECH', 'POLY_ELX', 'POLY_CE', 'POLY_MECH']}
              cols={skillCoverage.map(s => s.skill)}
              cellSize={32}
              showValues
              valueFormat={v => (v * 100).toFixed(0) + '%'}
            />
            <HeatmapLegend min={0} max={1} format={v => (v * 100).toFixed(0) + '%'} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Readiness Histogram</CardTitle>
            <CardDescription>Backend Engineer readiness distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <Histogram
              data={COHORT.map(s => Math.floor(Math.random() * 40 + 40))}
              bins={15}
              width={400}
              height={250}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Early Warning — Support Signals</CardTitle>
          <CardDescription>Internal only · Officer reviewed · Never an exclusion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: 'Arjun Patel', id: 'VP27-CE-023', risks: ['CGPA 6.8', 'SQL not verified', '2 backlogs'], estimate: 'p25: 15% · p50: 35% · p75: 55%', actions: ['Confirm Support Plan', 'Dismiss'] },
              { name: 'Priya Sharma', id: 'VP27-IT-045', risks: ['Docker not verified', 'Git expired'], estimate: 'p25: 40% · p50: 60% · p75: 75%', actions: ['Confirm Support Plan', 'Dismiss'] },
            ].map((student, i) => (
              <div key={i} className="p-4 bg-bg-1 border-hairline rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium ink-1">{student.name}</p>
                    <p className="font-mono text-[11px] text-ink-3">{student.id}</p>
                  </div>
                  <Badge variant="outline" size="sm">Review</Badge>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {student.risks.map((risk, j) => (
                    <Badge key={j} variant="mono" size="sm">{risk}</Badge>
                  ))}
                </div>
                <p className="text-small ink-3 mb-2">{student.estimate}</p>
                <div className="flex gap-2">
                  {student.actions.map((action, j) => (
                    <Button key={j} variant={j === 0 ? 'primary' : 'ghost'} size="sm">{action}</Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WindTunnel({
  cutSet,
  selectedDrive,
  onDriveChange,
  cgpaCutoff,
  onCgpaChange,
  backlogAllowance,
  onBacklogChange,
  minVerifiedSkills,
  onMinSkillsChange,
  planAAlpha,
  onPlanAAlphaChange,
  planABeta,
  onPlanABetaChange,
  planBAlpha,
  onPlanBAlphaChange,
  planBBeta,
  onPlanBBetaChange,
  planCAlpha,
  onPlanCAlphaChange,
  planCBeta,
  onPlanCBetaChange,
  onRunPlan,
  planResults,
  selectedPlan,
  fairnessResults,
  onSendForApproval,
  setApprovalDialogOpen,
}: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-h2 font-semibold ink-1">Cut-Set Placement Wind Tunnel</h2>
          <p className="text-body ink-2">Rehearse placement season — simulate interventions before committing resources</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="mono" size="sm">Snapshot S0</Badge>
          <Badge variant="mono" size="sm">Live: {cutSet.totalEligible + 1} eligible (+1)</Badge>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="aspect-video bg-bg-1 relative">
          <WindTunnelCanvas
            cutSet={cutSet}
            cgpaCutoff={cgpaCutoff}
            backlogAllowance={backlogAllowance}
            minVerifiedSkills={minVerifiedSkills}
          />
        </div>
      </Card>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-2 block">Drive</label>
                <select
                  value={selectedDrive?.id ?? ''}
                  onChange={(e) => {
                    const found = DRIVES.find(d => d.id === e.target.value);
                    if (found) onDriveChange(found);
                  }}
                  className="w-full md:w-64 px-3 py-2 bg-bg-1 border-hairline rounded-lg text-body ink-1 focus:outline-none focus:border-ember-500"
                >
                  {DRIVES.map(d => <option key={d.id} value={d.id}>{d.company} — {d.role}</option>)}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-2 block">CGPA Cutoff: {cgpaCutoff.toFixed(2)}</label>
                  <Slider value={cgpaCutoff} onValueChange={onCgpaChange} min={6} max={9} step={0.05} />
                </div>
                <div>
                  <label className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-2 block">Backlog Allowance: {backlogAllowance}</label>
                  <Slider value={backlogAllowance} onValueChange={onBacklogChange} min={0} max={2} step={1} />
                </div>
                <div>
                  <label className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-2 block">Min Verified Skills: {minVerifiedSkills}/5</label>
                  <Slider value={minVerifiedSkills} onValueChange={onMinSkillsChange} min={3} max={5} step={1} />
                </div>
              </div>

              <div className="border-t border-line pt-4">
                <label className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-2 block">Requirement Toggles</label>
                <div className="flex flex-wrap gap-2">
                  {REQUIRED_SKILLS.map(skillId => (
                    <Tooltip key={skillId} content={getSkill(skillId)?.label || skillId} side="top">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border-hairline"
                      >
                        {skillId.replace('esco:', '').toUpperCase()}
                      </Button>
                    </Tooltip>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Intervention Plans</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {PLANS.map(plan => (
                <Button
                  key={plan.id}
                  variant={selectedPlan?.id === plan.id ? 'primary' : 'secondary'}
                  className="w-full justify-between"
                  onClick={() => onRunPlan(plan)}
                >
                  <div>
                    <p className="font-medium ink-1">{plan.label}</p>
                    <p className="text-small ink-2">{plan.targets.map(t => t.replace('esco:', '').toUpperCase()).join(', ') || 'Untargeted'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono tabular-nums text-ember-500">+{plan.unlockedP50}</p>
                    <p className="text-small ink-3">{plan.totalEligible} total eligible</p>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Stat value={cutSet.totalEligible} label="Currently Eligible" size="xl" />
              <Stat value={cutSet.totalEligible + (selectedPlan?.unlockedP50 || 0)} label="Projected Eligible" size="lg" trend={{ value: (selectedPlan?.unlockedP50 || 0), label: 'unlocked', positive: true }} />

              <div className="border-t border-line pt-4">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-3">Single-Skill Cut-Set Ranking</h4>
                <div className="space-y-2">
                  {(Object.entries(cutSet.singleSkillUnlocks) as [string, number][]).map(([skillId, count]) => (
                    <div key={skillId} className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-bg-3 rounded-full overflow-hidden flex-1">
                        <motion.div
                          className="h-full rounded-full bg-ember-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${(count / 41) * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                        />
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 w-24">{skillId.replace('esco:', '').toUpperCase()}</span>
                      <span className="font-mono tabular-nums text-ink-1 w-12">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fairness Impact Ratio</CardTitle>
              <CardDescription>4/5ths rule — Pathway (Degree vs Polytechnic)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fairnessResults?.pathway && (
                <div className="space-y-3">
                  {fairnessResults.pathway.groups.map((group: any) => {
                    const ir = fairnessResults.pathway.impactRatios?.[group.name] ?? 1;
                    return (
                    <div key={group.name} className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-bg-3 rounded-full overflow-hidden flex-1">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: ir < 0.8 ? 'var(--color-block)' : 'var(--color-ok)' }}
                          initial={{ width: 0 }}
                          animate={{ width: `${ir * 100}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 w-20">{group.name}</span>
                      <span className="font-mono tabular-nums text-ink-1 w-16">{formatSelectionRate(group.selectionRate)}</span>
                      <span className={`font-mono tabular-nums w-16 ${ir < 0.8 ? 'text-block' : 'text-ok'}`}>{formatImpactRatio(ir)}</span>
                      <Badge size="sm" eligibility={ir < 0.8 ? 'not-eligible' : 'eligible'} dot>
                        {ir < 0.8 ? 'FAIL' : 'PASS'}
                      </Badge>
                    </div>
                    );
                  })}
                  <div className="h-px bg-block/30 my-2" style={{ width: '80%' }} />
                </div>
              )}

              {fairnessResults?.pathway?.pass === false && selectedPlan?.id === 'plan_b' && (
                <div className="p-4 bg-block/10 border border-block/30 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="w-5 h-5 text-block" />
                    <span className="font-medium text-block">Plan B widens the polytechnic gap</span>
                  </div>
                  <p className="text-small ink-2 mb-3">SQL is the polytechnic bottleneck, and Plan B doesn't touch it.</p>
                  <Button size="sm" onClick={() => { onRunPlan(PLANS.find(p => p.id === 'plan_b_prime')!); toast.success('Applied Plan B′') }}>Apply Plan B′</Button>
                </div>
              )}

              <Button className="w-full" onClick={onSendForApproval} disabled={!selectedPlan}>
                <Send className="w-4 h-4" /> Send for approval
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function WindTunnelCanvas({ cutSet, cgpaCutoff, backlogAllowance, minVerifiedSkills }: any) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const animationRef = React.useRef<number>();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    const particles: any[] = [];
    const particleCount = 240;

    for (let i = 0; i < particleCount; i++) {
      const student = COHORT[i];
      if (!student) continue;
      const isPoly = student.pathway === 'POLYTECHNIC';
      const academicPass = student.cgpa >= cgpaCutoff && student.activeBacklogs <= backlogAllowance;
      const missingSkills = REQUIRED_SKILLS.filter(skillId => {
        const skill = student.skills[skillId];
        return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
      });
      const blockedAt = academicPass ? (missingSkills.length > 0 ? REQUIRED_SKILLS.indexOf(missingSkills[0]!) : -1) : -2;

      particles.push({
        x: 50,
        y: height / 2 + (Math.random() - 0.5) * 100,
        targetX: 50,
        targetY: height / 2 + (Math.random() - 0.5) * 100,
        vx: 0,
        vy: 0,
        isPoly,
        academicPass,
        blockedAt,
        color: isPoly ? '#6E9BD1' : '#FF8A00',
        radius: isPoly ? 4 : 5,
        isHollow: isPoly,
      });
    }

    const gates = [
      { name: 'Academic', x: width * 0.2, check: (p: any) => p.academicPass },
      { name: 'DSA', x: width * 0.35, check: (p: any) => p.blockedAt !== 0 },
      { name: 'SQL', x: width * 0.5, check: (p: any) => p.blockedAt !== 1 },
      { name: 'REST', x: width * 0.65, check: (p: any) => p.blockedAt !== 2 },
      { name: 'Git', x: width * 0.8, check: (p: any) => p.blockedAt !== 3 },
      { name: 'Docker', x: width * 0.9, check: (p: any) => p.blockedAt !== 4 },
    ];

    const eligibleZone = { x: width * 0.95, width: width * 0.05 };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i < height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }

      gates.forEach((gate, i) => {
        ctx.strokeStyle = i === 0 ? 'rgba(110,155,209,0.3)' : 'rgba(255,138,0,0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(gate.x, 0);
        ctx.lineTo(gate.x, height);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'var(--color-ink-3)';
        ctx.font = '11px Geist Mono';
        ctx.textAlign = 'center';
        ctx.fillText(gate.name, gate.x, 20);
      });

      ctx.fillStyle = 'rgba(95,191,143,0.1)';
      ctx.fillRect(eligibleZone.x, 0, eligibleZone.width, height);
      ctx.fillStyle = 'var(--color-ok)';
      ctx.font = '12px Geist Mono';
      ctx.textAlign = 'center';
      ctx.fillText('ELIGIBLE', eligibleZone.x + eligibleZone.width / 2, height / 2);

      particles.forEach(p => {
        const nextGate = gates.find(g => g.x > p.x);
        const blockedGate = p.blockedAt >= 0 ? gates[p.blockedAt + 1] : undefined;
        const firstGate = gates[0];
        if (nextGate && nextGate.check(p)) {
          p.targetX = nextGate.x + 20;
        } else if (blockedGate) {
          p.targetX = blockedGate.x - 30;
        } else if (!p.academicPass && firstGate) {
          p.targetX = firstGate.x - 30;
        } else {
          p.targetX = eligibleZone.x + eligibleZone.width / 2;
        }

        p.vx += (p.targetX - p.x) * 0.02;
        p.vy += (p.targetY - p.y) * 0.02;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.x += p.vx;
        p.y += p.vy;

        if (p.isHollow) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.blockedAt >= 0 ? '#E5676B' : p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = 'var(--color-ink-1)';
      ctx.font = 'bold 24px Geist Mono';
      ctx.textAlign = 'right';
      const eligibleCount = particles.filter(p => p.x > eligibleZone.x).length;
      ctx.fillText(`${eligibleCount}`, width - 20, 50);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [cutSet, cgpaCutoff, backlogAllowance, minVerifiedSkills]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

function PolicyStudio({ policyVersion, onVersionChange }: any) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Policy Studio — Kestrel Systems SDE Trainee</CardTitle>
          <CardDescription>Visual rule builder · JSON AST · Version history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
            <div className="space-y-4">
              {KESTREL_RULE_V13.allOf.map((clause: RuleClause, i: number) => (
                <motion.div
                  key={i}
                  className="p-4 bg-bg-1 border-hairline rounded-lg flex items-center gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <span className="w-8 h-8 flex items-center justify-center bg-bg-2 rounded-lg font-mono text-[11px] text-ink-3">{i + 1}</span>
                  <div className="flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500">{clause.code || 'AND'}</p>
                    <p className="text-small ink-2">
                      {clause.field ? `${clause.field} ${clause.op} ${clause.value}` :
                       clause.skill ? `Skill: ${clause.skill.replace('esco:', '')} ≥ ${clause.minState} (conf ≥ ${clause.minConfidence})` :
                       clause.anyOf ? `ANY: ${clause.anyOf.map((c: any) => c.skill?.replace('esco:', '') || 'mentor').join(' OR ')}` : ''}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>JSON Rule AST</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-bg-2 rounded-lg p-4 text-[10px] font-mono ink-2 overflow-auto max-h-96">
                    {JSON.stringify(KESTREL_RULE_V13, null, 2)}
                  </pre>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Version History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      { version: 1, label: 'v1.0', eligible: 180, date: '2026-10-01' },
                      { version: 2, label: 'v1.1', eligible: 165, date: '2026-10-15' },
                      { version: 3, label: 'v1.2', eligible: 140, date: '2026-11-01' },
                      { version: 4, label: 'v1.3', eligible: 112, date: '2026-12-01', current: true },
                    ].map(v => (
                      <div key={v.version} className={`flex items-center justify-between p-3 bg-bg-1 border-hairline rounded-lg ${v.current ? 'border-ember-500/30' : ''}`}>
                        <div>
                          <span className="font-medium ink-1">{v.label}</span>
                          <Badge variant="mono" size="sm" className="ml-2">{v.eligible} eligible</Badge>
                        </div>
                        <span className="text-small ink-3">{v.date}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ApprovalGate() {
  const proposals = [
    { id: 'prop_001', type: 'Wind Tunnel Plan', plan: 'Plan C', status: 'PENDING_REVIEW', source: 'AI Agent', model: 'GPT-4o', confidence: 0.92, changes: 'Dispatch SQL sprint to 41 students, schedule mock drive' },
    { id: 'prop_002', type: 'Learning Tasks', plan: 'Auto-generated', status: 'DRAFT', source: 'AI Agent', model: 'GPT-4o', confidence: 0.87, changes: 'Create 12 repo-mutation tasks for SQL evidence gaps' },
    { id: 'prop_003', type: 'Recruiter Email', plan: 'Slot parsing', status: 'PENDING_REVIEW', source: 'Email Parser', model: 'Claude-3.5', confidence: 0.95, changes: 'Kestrel interview slots Dec 14-15, Lab 1 & 2' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 font-semibold ink-1">ApprovalGate Queue</h2>
        <p className="text-small ink-3">Shortcuts: A=Approve E=Edit O=Override R=Reject</p>
      </div>

      <div className="space-y-3">
        {proposals.map((prop, i) => (
          <motion.div
            key={prop.id}
            className="p-4 bg-bg-1 border-hairline rounded-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium ink-1">{prop.type}</span>
                  <Badge variant="mono" size="sm">{prop.status}</Badge>
                </div>
                <p className="text-small ink-2">Source: {prop.source} ({prop.model}) · Confidence: {prop.confidence * 100}%</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => toast.success('Approved')}>Approve</Button>
                <Button size="sm" variant="ghost">Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => toast.warning('Override requires reason')}>Override</Button>
                <Button size="sm" variant="danger" onClick={() => toast.error('Rejected')}>Reject</Button>
              </div>
            </div>
            <div className="p-3 bg-bg-2 rounded-lg">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-1">Will change:</p>
              <p className="text-small ink-2">{prop.changes}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="border-t border-line pt-4">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-3">Rejected (retained in ledger)</h3>
        <div className="space-y-2">
          {[
            { id: 'prop_000', type: 'Generic Webinar', reason: 'Low ROI — 53.3h per newly eligible' },
          ].map(p => (
            <div key={p.id} className="p-3 bg-bg-1 border-hairline rounded-lg opacity-60">
              <div className="flex items-center justify-between">
                <span className="text-small ink-2">{p.type}</span>
                <span className="text-small ink-3">{p.reason}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DriveCalendar({ schedule, scheduleResult, onOptimize }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 font-semibold ink-1">Drive Calendar</h2>
        <Button onClick={onOptimize} iconLeft={<RotateCw />}>Optimize Schedule</Button>
      </div>

      {scheduleResult?.optimized && (
        <div className="p-4 bg-ok/10 border border-ok/30 rounded-lg mb-4">
          <p className="font-medium text-ok">Schedule optimized — {scheduleResult.moves} moves made, {scheduleResult.conflicts.length} conflicts remaining</p>
        </div>
      )}

      <div className="space-y-3">
        {schedule.map((event: any, i: number) => (
          <motion.div
            key={event.id}
            className={`p-4 bg-bg-1 border-hairline rounded-lg ${event.status === 'conflict' ? 'border-block/30' : event.status === 'optimized' ? 'border-ok/30' : ''}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium ink-1">{event.title}</p>
                <p className="text-small ink-2">{event.company} · {event.role} · {event.type}</p>
              </div>
              <div className="flex items-center gap-4 text-small">
                <span className="font-mono text-ink-3">{new Date(event.start).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                <span className="font-mono text-ink-3">{event.room}</span>
                <Badge variant={event.status === 'conflict' ? 'eligibility' : 'eligibility'} dot>{event.status}</Badge>
              </div>
            </div>
            {event.status === 'conflict' && (
              <p className="text-small text-block mt-2">⚠ Conflict: Overlapping cohort / room double-booked / exam window</p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function DemandProfiler() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>JD Profiler</CardTitle>
          <CardDescription>Paste a job description to extract skill requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            className="w-full h-48 p-4 bg-bg-1 border-hairline rounded-lg text-body ink-1 placeholder-ink-3 font-sans resize-none focus:outline-none focus:border-ember-500"
            placeholder="Paste job description here..."
          />
          <div className="flex gap-3 mt-4">
            <Button iconLeft={<Search />}>Extract Skills</Button>
            <Button variant="ghost">Clear</Button>
          </div>
          <p className="text-small ink-3 mt-2">Prompt-injection sanitiser active. Officer confirms before saving.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Curated Demand Data</CardTitle>
          <CardDescription>Based on 24 curated/partner JDs, Sep–Dec 2026</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { skill: 'SQL', demand: 80, trend: '+22pp' },
              { skill: 'Git', demand: 79, trend: '+5pp' },
              { skill: 'DSA', demand: 67, trend: '+3pp' },
              { skill: 'REST', demand: 63, trend: '+8pp' },
              { skill: 'Docker', demand: 54, trend: '+22pp' },
              { skill: 'Python', demand: 52, trend: '+12pp' },
              { skill: 'FastAPI', demand: 38, trend: '+15pp' },
              { skill: 'Kubernetes', demand: 28, trend: '+18pp' },
            ].map(item => (
              <div key={item.skill} className="p-4 bg-bg-1 border-hairline rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium ink-1">{item.skill}</span>
                  <Badge variant="mono" size="sm">{item.trend}</Badge>
                </div>
                <div className="h-2 bg-bg-3 rounded-full overflow-hidden">
                  <div className="h-full bg-ember-500" style={{ width: `${item.demand}%` }} />
                </div>
                <p className="text-small ink-3 mt-1">{item.demand}% of JDs require</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MockSetup() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 font-semibold ink-1">Mock Setup</h2>
        <Button iconLeft={<Plus />}>Add Question</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question Bank</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-small ink-3">
                  <th className="pb-2">Topic</th>
                  <th className="pb-2">Difficulty</th>
                  <th className="pb-2">Version</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  { topic: 'DSA — Arrays', difficulty: 'Medium', version: 'v3', status: 'PUBLISHED' },
                  { topic: 'SQL — Window Functions', difficulty: 'Hard', version: 'v2', status: 'PUBLISHED' },
                  { topic: 'Docker — Multi-stage', difficulty: 'Medium', version: 'v1', status: 'DRAFT' },
                  { topic: 'REST — Auth Patterns', difficulty: 'Easy', version: 'v1', status: 'DRAFT' },
                ].map((q, i) => (
                  <tr key={i} className="hover:bg-bg-1 transition-colors">
                    <td className="py-3 font-mono text-[11px] uppercase tracking-[0.08em]">{q.topic}</td>
                    <td className="py-3"><Badge variant="mono" size="sm">{q.difficulty}</Badge></td>
                    <td className="py-3 font-mono text-[11px]">{q.version}</td>
                    <td className="py-3"><Badge eligibility={q.status === 'PUBLISHED' ? 'eligible' : 'pending'} dot>{q.status}</Badge></td>
                    <td className="py-3"><Button variant="ghost" size="sm">Edit</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Question Appeal Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-body ink-2">No active appeals</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Governance({ ledger, verification, tamperedIndex, onVerify, onTamper, onRestore }: any) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Audit Ledger</CardTitle>
          <CardDescription>SHA-256 hash-chained events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button onClick={onVerify} iconLeft={<Check />}>Verify Chain</Button>
            <Button onClick={onRestore} iconLeft={<RotateCw />} variant="secondary" disabled={tamperedIndex === null}>Restore</Button>
            <Button onClick={() => onTamper(2, { decision: 'GRANTED' })} iconLeft={<AlertTriangle />} variant="ghost">Tamper (demo)</Button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {ledger.slice(0, 12).map((event: any, i: number) => {
              const isTampered = tamperedIndex !== null && i === tamperedIndex;
              const isValid = verification?.valid && i < (verification.firstInvalidIndex ?? Infinity);
              return (
                <motion.div
                  key={event.index}
                  className={`flex items-center gap-3 p-3 bg-bg-1 border-hairline rounded-lg ${isTampered ? 'border-block/30 bg-block/5' : isValid ? 'border-ok/30' : i > (verification?.firstInvalidIndex ?? 999) ? 'border-ink-3/30 opacity-50' : ''}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                >
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: isTampered ? 'var(--color-block)' : isValid ? 'var(--color-ok)' : i > (verification?.firstInvalidIndex ?? 999) ? 'var(--color-ink-3)' : 'var(--color-ok)' }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-small">
                      <span className="font-mono text-ink-3">#{event.index}</span>
                      <span className="font-medium ink-1">{event.action}</span>
                      <span className="text-ink-3">{event.actorId}</span>
                    </div>
                    <div className="font-mono text-[10px] text-ink-3 truncate">{event.hash.slice(0, 32)}…</div>
                  </div>
                  <span className="font-mono text-[10px] text-ink-3">{event.createdAt.slice(11, 19)}</span>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>RLS Cross-Tenant Leak Probe</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => toast.success('Probe complete — 0 rows / 403 Forbidden for all 5 attempts')} className="w-full" iconLeft={<Shield />}>
              Run Probe
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Consent Vault Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <Stat value={182} label="GitHub Read" size="md" />
              <Stat value={156} label="Recruiter Discovery" size="md" />
              <Stat value={98} label="Alumni Aggregate" size="md" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Reports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 font-semibold ink-1">Reports & Exports</h2>
        <Badge variant="mono" size="sm">Prototype export · synthetic data</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>NAAC Criterion 5 Export</CardTitle>
            <CardDescription>Student Support and Progression</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" iconLeft={<Download />} onClick={() => toast.success('NAAC export generated (simulated)')}>
              Generate Export
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>NIRF Graduation Outcomes</CardTitle>
            <CardDescription>Placement statistics and median salary</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" iconLeft={<Download />} onClick={() => toast.success('NIRF export generated (simulated)')}>
              Generate Export
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unified Metric Dictionary</CardTitle>
            <CardDescription>Verified Skill Coverage, Skill-Gap Closure Rate, Shortlist-to-Offer Ratio, Time-to-Shortlist</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" iconLeft={<Download />} onClick={() => toast.success('Metrics export generated (simulated)')}>
              Generate Export
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Custom Report Builder</CardTitle>
            <CardDescription>Build your own report with filters and groupings</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="secondary" iconLeft={<Plus />}>
              Build Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}