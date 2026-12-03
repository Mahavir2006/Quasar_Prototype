'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Shield, FileText, Zap, Database, GitBranch, ShieldCheck, Settings, Clock, Plus, Copy, QrCode, Eye, FileCheck } from 'lucide-react';
import { useStudentStore, useSessionStore, useUIStore } from '@/store';
import { SectionId, SkillState, SkillStateLabel, SkillStateColor, VERIFICATION_METHOD, ConsentScopeLabel } from '@/lib/labels';
import { DRIVES, Student } from '@/data/cohort';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Switch } from '@/components/ui/Switch';
import { Stat } from '@/components/ui/Stat';
import { RadarChart } from '@/components/charts/Radar';
import { toast } from '@/components/ui/Toast';
import { formatConfidence, formatExpiry, formatSkillId } from '@/lib/format';
import { getSkill, StudentSkill } from '@/data/skills';
import { evaluatePolicy, KESTREL_RULE_V13 } from '@/engine/policy';
import { buildCredential, verifyCredential } from '@/engine/credentials';
import { diagnoseGaps } from '@/engine/gap';
import { computeReadiness } from '@/engine/readiness';

const STUDENT_SECTIONS = [
  { id: SectionId.STUDENT_PASSPORT, label: 'Passport', icon: Shield },
  { id: SectionId.STUDENT_RESUME, label: 'Resume', icon: FileText },
  { id: SectionId.STUDENT_SKILL_GAP, label: 'Skill Gap', icon: Zap },
  { id: SectionId.STUDENT_LEARNING_PATH, label: 'Learning Path', icon: Database },
  { id: SectionId.STUDENT_MOCK_DRIVE, label: 'Mock Drive', icon: GitBranch },
  { id: SectionId.STUDENT_DRIVES_APPEALS, label: 'Drives & Appeals', icon: ShieldCheck },
  { id: SectionId.STUDENT_PRIVACY_CONSENT, label: 'Privacy & Consent', icon: Settings },
];

const SKILL_ICONS: Record<SkillState, React.ComponentType<{ className?: string }>> = {
  CLAIMED: Circle,
  OBSERVED: Eye,
  EVIDENCE_LINKED: FileCheck,
  VERIFIED: Shield,
  EXPIRED: Clock,
};

function Circle({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>;
}

export function StudentWorkspace() {
  const { section, setSection } = useSessionStore();
  const { currentStudent, verifySkill, revokeConsent, generateCredential, setGaps } = useStudentStore();
  const { addNotification } = useUIStore();
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [credential, setCredential] = useState<ReturnType<typeof buildCredential> | null>(null);
  const [showCredential, setShowCredential] = useState(false);
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState<typeof DRIVES[0] | null>(null);

  const student = currentStudent;

  const readiness = useMemo(() => (student ? computeReadiness(student, 'Backend Engineer') : null), [student]);
  const gaps = useMemo(() => (student ? diagnoseGaps(student, 'Backend Engineer') : null), [student]);
  const kestrelResult = useMemo(() => (student ? evaluatePolicy(KESTREL_RULE_V13, student) : null), [student]);

  useEffect(() => {
    if (gaps) setGaps(gaps);
  }, [gaps, setGaps]);

  if (!student || !readiness || !gaps || !kestrelResult) return null;

  const handleVerifySQL = () => {
    setSelectedSkill('esco:sql');
    setVerifyDialogOpen(true);
    setVerifyStep(0);
  };

  const simulateVerification = async () => {
    if (selectedSkill) {
      addNotification({ message: `Verifying ${formatSkillId(selectedSkill)}...`, type: 'info' });
      await new Promise(r => setTimeout(r, 2000));
      verifySkill(selectedSkill, VERIFICATION_METHOD.REPO_MUTATION, 0.86);
      addNotification({ message: `${formatSkillId(selectedSkill)} verified!`, type: 'success' });
      setVerifyDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-semibold ink-1">{student.name}</h1>
          <p className="text-body ink-2">{student.department} &middot; {student.pathway} &middot; CGPA {student.cgpa} &middot; {student.activeBacklogs} backlog{student.activeBacklogs !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge skillState={SkillState.VERIFIED} dot>Ready</Badge>
          <Button onClick={handleVerifySQL} iconLeft={<Zap />}>
            Verify SQL
          </Button>
        </div>
      </div>

      <Tabs defaultValue={section} onChange={setSection}>
        <Tabs.List className="w-full">
          {STUDENT_SECTIONS.map(s => (
            <Tabs.Trigger key={s.id} value={s.id}>
              <s.icon className="w-4 h-4" />
              {s.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value={SectionId.STUDENT_PASSPORT}>
          <EvidencePassport student={student} onVerifyClick={setSelectedSkill} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_RESUME}>
          <ProofCarryingResume student={student} credential={credential} onGenerate={generateCredential} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_SKILL_GAP}>
          <ThreeWaySkillGap student={student} readiness={readiness} gaps={gaps} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_LEARNING_PATH}>
          <LearningPath student={student} gaps={gaps} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_MOCK_DRIVE}>
          <MockDrive student={student} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_DRIVES_APPEALS}>
          <DrivesAndAppeals student={student} kestrelResult={kestrelResult} onAppealClick={() => setAppealDialogOpen(true)} onSelectDrive={setSelectedDrive} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.STUDENT_PRIVACY_CONSENT}>
          <PrivacyConsent student={student} onRevoke={revokeConsent} />
        </Tabs.Content>
      </Tabs>
    </div>
  );
}

function EvidencePassport({ student, onVerifyClick }: { student: Student; onVerifyClick: (skillId: string) => void }) {
  const skills = (Object.entries(student.skills) as [string, StudentSkill][]).filter(([_, s]) => s.state !== SkillState.CLAIMED || s.evidenceIds.length > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {skills.map(([skillId, skill]) => {
          const skillInfo = getSkill(skillId);
          const isSql = skillId === 'esco:sql';
          return (
            <motion.div
              key={skillId}
              className="p-4 bg-bg-1 border-hairline rounded-lg hover:border-line-strong transition-colors"
              whileHover={{ y: -2 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium ink-1">{skillInfo?.label || skillId}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{skillId}</p>
                </div>
                <Badge skillState={skill.state} dot>{SkillStateLabel[skill.state]}</Badge>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-bg-3 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      width: `${skill.confidence * 100}%`,
                      backgroundColor: SkillStateColor[skill.state],
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.confidence * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
                <div className="flex items-center justify-between text-small">
                  <span className="ink-3">Confidence</span>
                  <span className="font-mono tabular-nums ink-1">{formatConfidence(skill.confidence)}</span>
                </div>

                {skill.expiresAt && (
                  <div className="flex items-center gap-1 text-small ink-3">
                    <Clock className="w-3 h-3" />
                    <span>{formatExpiry(skill.expiresAt)}</span>
                  </div>
                )}

                {skill.evidenceIds.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {skill.evidenceIds.slice(0, 3).map((id: string, i: number) => (
                      <Badge key={i} variant="mono" size="sm">{id}</Badge>
                    ))}
                    {skill.evidenceIds.length > 3 && <Badge variant="mono" size="sm">+{skill.evidenceIds.length - 3} more</Badge>}
                  </div>
                )}

                <div className="flex items-center gap-1 text-[10px] font-mono text-ink-3">
                  <Badge variant="mono" size="sm">{skillInfo?.escoSlug || ''}</Badge>
                  <Badge variant="mono" size="sm">{skillInfo?.onetSoc || ''}</Badge>
                  <Badge variant="mono" size="sm">NSQF {skillInfo?.nsqfLevel || ''}</Badge>
                </div>
              </div>

              {isSql && skill.state === 'EVIDENCE_LINKED' && (
                <Button className="w-full mt-3" size="sm" onClick={() => onVerifyClick(skillId)} iconLeft={<Zap />}>
                  Verify now
                </Button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ProofCarryingResume({ student, credential, onGenerate }: { student: any; credential: any; onGenerate: () => any }) {
  const [flipped, setFlipped] = useState(false);
  const [generatedCredential, setGeneratedCredential] = useState<any>(credential);

  const handleGenerate = () => {
    const cred = onGenerate();
    setGeneratedCredential(cred);
    toast.success('Credential generated');
  };

  const frontFace = (
    <div className="absolute inset-0 backface-hidden bg-bg-1 border-hairline rounded-xl p-8 shadow-xl">
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-h2 font-semibold ink-1">{student.name}</h2>
            <p className="text-body ink-2">{student.department} &middot; {student.pathway}</p>
          </div>
          <Badge skillState={SkillState.VERIFIED} dot>Verified Skills</Badge>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto">
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500 mb-3">Verified Skills</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(student.skills)
                .filter(([_, s]: [string, any]) => s.state === SkillState.VERIFIED)
                .map(([skillId, _s]: [string, any]) => (
                  <Badge key={skillId} skillState={SkillState.VERIFIED} dot>{getSkill(skillId)?.label || skillId}</Badge>
                ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 mb-3">Claimed / In Progress</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(student.skills)
                .filter(([_, s]: [string, any]) => s.state !== SkillState.VERIFIED)
                .map(([skillId, s]: [string, any]) => (
                  <Badge key={skillId} skillState={s.state} dot size="sm">{getSkill(skillId)?.label || skillId}</Badge>
                ))}
            </div>
          </div>
        </div>

        <div className="text-center text-small ink-3">
          Click to flip for signed credential
        </div>
      </div>
    </div>
  );

  const backFace = (
    <div className="absolute inset-0 backface-hidden bg-bg-1 border-hairline rounded-xl p-8 shadow-xl" style={{ transform: 'rotateY(180deg)' }}>
      {generatedCredential ? (
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold ink-1">W3C Verifiable Credential</h3>
            <Badge variant="mono" size="sm">Open Badge 3.0</Badge>
          </div>
          <pre className="flex-1 overflow-auto bg-bg-2 rounded-lg p-4 text-[10px] font-mono ink-2">
            {JSON.stringify(generatedCredential, null, 2)}
          </pre>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-line">
            <Button variant="ghost" size="sm" onClick={() => toast.success('Copied verification link')}>
              <Copy className="w-4 h-4" /> Copy link
            </Button>
            <Button variant="ghost" size="sm">
              <QrCode className="w-4 h-4" /> QR
            </Button>
            <Button size="sm" onClick={() => { const valid = verifyCredential(generatedCredential); toast[valid ? 'success' : 'error'](valid ? 'Signature valid' : 'Signature invalid') }}>
              <Shield className="w-4 h-4" /> Verify
            </Button>
          </div>
        </div>
      ) : (
        <div className="h-full flex items-center justify-center">
          <Button onClick={handleGenerate} iconLeft={<Shield />}>
            Generate Credential
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="perspective-1000" onClick={() => setFlipped(!flipped)}>
        <motion.div
          className="relative w-full max-w-2xl mx-auto h-96 transform-style-3d transition-transform duration-700"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          whileHover={{ rotateY: flipped ? 185 : -5 }}
        >
          {frontFace}
          {backFace}
        </motion.div>
      </div>
    </div>
  );
}

function ThreeWaySkillGap({ student, readiness, gaps }: { student: any; readiness: any; gaps: any }) {
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-[1fr_300px] gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Skill Radar &mdash; Backend Engineer</CardTitle>
            <CardDescription>Student vs Role vs Institution coverage</CardDescription>
          </CardHeader>
          <CardContent>
            <RadarChart
              data={readiness.breakdown.map((b: any) => ({
                axis: b.skillLabel,
                value: Math.round(b.credit * 100),
                max: 100,
              }))}
              referenceData={[
                { axis: 'DSA', value: 80, max: 100 },
                { axis: 'SQL', value: 85, max: 100 },
                { axis: 'REST', value: 75, max: 100 },
                { axis: 'Git', value: 90, max: 100 },
                { axis: 'Docker', value: 70, max: 100 },
              ]}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Readiness</CardTitle>
              <CardDescription>Backend Engineer</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <Stat value={readiness.score} suffix="%" size="xl" label="Overall" />
                <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="font-mono text-2xl text-ok">{readiness.requiredMet}</p>
                    <p className="text-small ink-3">Required met</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl text-pend">{readiness.preferredMet}</p>
                    <p className="text-small ink-3">Preferred met</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gap Classification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {gaps.actualSkillGaps.slice(0, 3).map((gap: any) => (
                  <div key={gap.skillId} className="flex items-center gap-3 p-3 bg-bg-1 rounded-lg">
                    <Badge skillState={SkillState.CLAIMED} dot>Actual</Badge>
                    <div className="flex-1">
                      <p className="font-medium ink-1">{gap.skillLabel}</p>
                      <p className="text-small ink-2">Missing skill &mdash; needs proof-producing mini-project</p>
                    </div>
                    <Badge variant="mono" size="sm">{gap.estimatedHours}h</Badge>
                  </div>
                ))}
                {gaps.evidenceGaps.slice(0, 3).map((gap: any) => (
                  <div key={gap.skillId} className="flex items-center gap-3 p-3 bg-bg-1 rounded-lg">
                    <Badge skillState={SkillState.EVIDENCE_LINKED} dot>Evidence</Badge>
                    <div className="flex-1">
                      <p className="font-medium ink-1">{gap.skillLabel}</p>
                      <p className="text-small ink-2">Has evidence &mdash; needs Repo-Mutation or Artifact Viva</p>
                    </div>
                    <Badge variant="mono" size="sm">{gap.estimatedHours}h</Badge>
                  </div>
                ))}
                {gaps.recencyGaps.slice(0, 2).map((gap: any) => (
                  <div key={gap.skillId} className="flex items-center gap-3 p-3 bg-bg-1 rounded-lg">
                    <Badge skillState={SkillState.EXPIRED} dot>Recency</Badge>
                    <div className="flex-1">
                      <p className="font-medium ink-1">{gap.skillLabel}</p>
                      <p className="text-small ink-2">Expired &mdash; needs Refresh Micro-Task</p>
                    </div>
                    <Badge variant="mono" size="sm">{gap.estimatedHours}h</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LearningPath({ student, gaps }: { student: any; gaps: any }) {
  const tasks = [
    { id: 1, skill: 'SQL', type: 'Repo-Mutation', hours: 10, description: 'Optimize slow query in inventory-api repo', proof: 'PR with EXPLAIN ANALYZE', status: 'pending' },
    { id: 2, skill: 'Docker', type: 'Artifact Viva', hours: 8, description: 'Multi-stage build for FastAPI service', proof: 'Dockerfile + compose + viva recording', status: 'pending' },
    { id: 3, skill: 'Git', type: 'Mock Rubric', hours: 6, description: 'Rebase workflow with conflict resolution', proof: 'Clean history + rubric score', status: 'pending' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Learning Path &mdash; Backend Engineer</CardTitle>
          <CardDescription>Proof-producing tasks to close gaps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                className="flex items-center gap-4 p-4 bg-bg-1 border-hairline rounded-lg"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-lg bg-bg-2 flex items-center justify-center font-mono text-ink-3">{i + 1}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium ink-1">{task.skill} &mdash; {task.type}</h4>
                    <Badge variant="mono" size="sm">{task.hours}h</Badge>
                  </div>
                  <p className="text-small ink-2">{task.description}</p>
                  <p className="text-small ink-3 mt-1">Proof: {task.proof}</p>
                </div>
                <Button variant="ghost" size="sm">Start</Button>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MockDrive({ student }: { student: any }) {
  const rounds = [
    { name: 'Aptitude', questions: 5, time: 15, status: 'completed', score: 78 },
    { name: 'Coding', questions: 2, time: 45, status: 'in-progress', score: null },
    { name: 'Interview', questions: 3, time: 30, status: 'pending', score: null },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-h2 font-semibold ink-1">Mock Drive</h2>
          <p className="text-body ink-2">Three rounds &mdash; practice before the real drive</p>
        </div>
        <Button iconLeft={<Plus />}>Start New Mock</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {rounds.map((round, i) => (
          <Card key={round.name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{round.name}</CardTitle>
                <Badge eligibility={round.status === 'completed' ? 'eligible' : round.status === 'in-progress' ? 'pending' : undefined} variant={round.status === 'pending' ? 'outline' : 'eligibility'} dot>
                  {round.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-center">
                <Stat value={round.score !== null ? round.score : '&mdash;'} suffix={round.score !== null ? '%' : ''} label="Score" size="md" />
                <div className="flex items-center justify-center gap-2 text-small ink-3">
                  <span>{round.questions} Q</span>
                  <span>&middot;</span>
                  <span>{round.time} min</span>
                </div>
                <Button className="w-full" variant={round.status === 'pending' ? 'secondary' : 'primary'}>
                  {round.status === 'completed' ? 'Review' : round.status === 'in-progress' ? 'Continue' : 'Start'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DrivesAndAppeals({ student, kestrelResult, onAppealClick, onSelectDrive }: { student: any; kestrelResult: any; onAppealClick: () => void; onSelectDrive: (drive: typeof DRIVES[0]) => void }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {DRIVES.map(drive => {
          const eligible = student.cgpa >= drive.requirements.minCgpa &&
            student.activeBacklogs <= drive.requirements.maxBacklogs &&
            drive.requirements.requiredSkills.every((skillId: string) => {
              const skill = student.skills[skillId];
              return skill?.state === 'VERIFIED' && (skill.confidence ?? 0) >= 0.7;
            });

          return (
            <Card key={drive.id} className="hover:border-line-strong transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold ink-1">{drive.company}</span>
                      <Badge eligibility={eligible ? 'eligible' : 'not-eligible'} dot>
                        {eligible ? 'Eligible' : 'Not eligible'}
                      </Badge>
                    </div>
                    <p className="text-body ink-2">{drive.role}</p>
                    <p className="text-small ink-3 mt-1">Deadline: {new Date(drive.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => onSelectDrive(drive)}>Details</Button>
                </div>

                {!eligible && (
                  <div className="mt-4 p-4 bg-bg-2 rounded-lg space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-block">Failed requirements:</p>
                    <div className="flex flex-wrap gap-1">
                      {drive.requirements.requiredSkills.map((skillId: string) => {
                        const skill = student.skills[skillId];
                        const pass = skill?.state === 'VERIFIED' && (skill.confidence ?? 0) >= 0.7;
                        return (
                          <Badge key={skillId} skillState={pass ? SkillState.VERIFIED : (skill?.state || SkillState.CLAIMED)} dot size="sm">
                            {getSkill(skillId)?.label || skillId}
                          </Badge>
                        );
                      })}
                    </div>
                    {drive.id === 'drv_kestrel_2027_sde' && kestrelResult.counterfactual && (
                      <div className="mt-3 p-3 bg-ember-500/10 border border-ember-500/20 rounded-lg">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ember-500">Counterfactual:</p>
                        <p className="text-small ink-1 mt-1">{kestrelResult.counterfactual}</p>
                        <Button className="w-full mt-2" size="sm" onClick={onAppealClick}>Close Gap Now</Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function PrivacyConsent({ student, onRevoke }: { student: any; onRevoke: (scope: string) => void }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Sources &amp; Scopes</CardTitle>
          <CardDescription>Control what data AXIOM can access and who can discover you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(student.consent).map(([scope, granted]) => (
              <div key={scope} className="flex items-center justify-between p-4 bg-bg-1 border-hairline rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-bg-2 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-ink-3" />
                  </div>
                  <div>
                    <p className="font-medium ink-1">{ConsentScopeLabel[scope as keyof typeof ConsentScopeLabel]}</p>
                    <p className="text-small ink-2">
                      {scope === 'GITHUB_READ' ? 'Read public repositories for skill verification' :
                       scope === 'RECRUITER_DISCOVERY' ? 'Allow recruiters to find your verified profile' :
                       'Include in alumni aggregate analytics'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={Boolean(granted)}
                  onCheckedChange={(checked) => !checked && onRevoke(scope)}
                  label=""
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recruiter Access Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { recruiter: 'Meera Iyer (Kestrel Systems)', time: '2h ago', action: 'Viewed profile + SQL verification' },
              { recruiter: 'Rajesh Kumar (Northwind Labs)', time: '1d ago', action: 'Viewed profile' },
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-bg-1 border-hairline rounded-lg">
                <div>
                  <p className="font-medium ink-1">{log.recruiter}</p>
                  <p className="text-small ink-2">{log.action}</p>
                </div>
                <span className="font-mono text-[11px] text-ink-3">{log.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Under-18 Safeguard Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <Switch
            checked={false}
            onCheckedChange={() => {}}
            label="Enable parental consent gate"
            description="Behavioural tracking is hard-disabled when enabled"
          />
        </CardContent>
      </Card>
    </div>
  );
}