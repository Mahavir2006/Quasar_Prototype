'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Users, Briefcase, Calendar, FileText, Shield, Check, X, Eye, Download } from 'lucide-react';
import { useRecruiterStore, useSessionStore, useUIStore } from '@/store';
import { SectionId, SkillState } from '@/lib/labels';
import { COHORT, DRIVES } from '@/data/cohort';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Sheet } from '@/components/ui/Sheet';
import { Tooltip } from '@/components/ui/Tooltip';
import { formatConfidence } from '@/lib/format';
import { getSkill } from '@/data/skills';

const RECRUITER_SECTIONS = [
  { id: SectionId.RECRUITER_CANDIDATES, label: 'Candidates', icon: Users },
  { id: SectionId.RECRUITER_SHORTLIST, label: 'Shortlist', icon: Briefcase },
  { id: SectionId.RECRUITER_SCHEDULE_OFFERS, label: 'Schedule & Offers', icon: Calendar },
  { id: SectionId.RECRUITER_ROLE_INTAKE, label: 'Role Intake', icon: FileText },
];

export function RecruiterWorkspace() {
  const { section, setSection } = useSessionStore();
  const { searchQuery, filteredStudents, shortlist, setSearchQuery, filterStudents, toggleShortlist } = useRecruiterStore();
  const { addNotification } = useUIStore();
  const [selectedStudent, setSelectedStudent] = React.useState<any>(null);
  const [evidenceDrawerOpen, setEvidenceDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    filterStudents();
  }, [filterStudents]);

  const kestrelDrive = DRIVES.find(d => d.id === 'drv_kestrel_2027_sde');
  const eligibleStudents = COHORT.filter(s => s.consent.RECRUITER_DISCOVERY && kestrelDrive && 
    s.cgpa >= kestrelDrive.requirements.minCgpa &&
    s.activeBacklogs <= kestrelDrive.requirements.maxBacklogs &&
    kestrelDrive.requirements.requiredSkills.every(skillId => {
      const skill = s.skills[skillId];
      return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
    })
  );

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-semibold ink-1">Recruiter Workspace</h1>
          <p className="text-body ink-2">Meera Iyer · Kestrel Systems · Talent Acquisition</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="mono" size="sm">{filteredStudents.length} candidates</Badge>
          <Badge variant="mono" size="sm">{shortlist.length} shortlisted</Badge>
        </div>
      </div>

      <Tabs defaultValue={section} onChange={setSection}>
        <Tabs.List className="w-full">
          {RECRUITER_SECTIONS.map(s => (
            <Tabs.Trigger key={s.id} value={s.id}>
              <s.icon className="w-4 h-4" />
              {s.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value={SectionId.RECRUITER_CANDIDATES}>
          <CandidatesView
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            students={filteredStudents}
            shortlist={shortlist}
            onToggleShortlist={toggleShortlist}
            onViewDetails={setSelectedStudent}
            setEvidenceDrawerOpen={setEvidenceDrawerOpen}
          />
        </Tabs.Content>

        <Tabs.Content value={SectionId.RECRUITER_SHORTLIST}>
          <ShortlistBoard shortlist={shortlist} onToggleShortlist={toggleShortlist} />
        </Tabs.Content>

        <Tabs.Content value={SectionId.RECRUITER_SCHEDULE_OFFERS}>
          <ScheduleOffers />
        </Tabs.Content>

        <Tabs.Content value={SectionId.RECRUITER_ROLE_INTAKE}>
          <RoleIntake />
        </Tabs.Content>
      </Tabs>

      {selectedStudent && evidenceDrawerOpen && (
        <Sheet open={evidenceDrawerOpen} onOpenChange={setEvidenceDrawerOpen} side="right" size="xl" title={`${selectedStudent.name} — Evidence`}>
          <EvidenceDrawer student={selectedStudent} onClose={setEvidenceDrawerOpen} />
        </Sheet>
      )}
    </div>
  );
}

function CandidatesView({
  searchQuery,
  onSearchChange,
  students,
  shortlist,
  onToggleShortlist,
  onViewDetails,
  setEvidenceDrawerOpen,
}: any) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, ID, or verified skill…"
            className="w-full pl-10 pr-4 py-2.5 bg-bg-1 border-hairline rounded-lg text-body ink-1 placeholder-ink-3 focus:outline-none focus:border-ember-500"
          />
        </div>
        <Button variant="ghost" iconLeft={<Filter />}>Filters</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {students.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-ink-3">No candidates match your search</p>
          </div>
        ) : (
          students.map((student: any) => (
            <CandidateCard
              key={student.id}
              student={student}
              isShortlisted={shortlist.includes(student)}
              onToggleShortlist={onToggleShortlist}
              onViewDetails={onViewDetails}
              setEvidenceDrawerOpen={setEvidenceDrawerOpen}
            />
          ))
        )}
      </div>
    </div>
  );
}

function CandidateCard({ student, isShortlisted, onToggleShortlist, onViewDetails, setEvidenceDrawerOpen }: any) {
  const verifiedSkills = Object.entries(student.skills)
    .filter(([_, s]: [string, any]) => s.state === SkillState.VERIFIED)
    .slice(0, 5);

  return (
    <motion.div
      className="p-4 bg-bg-1 border-hairline rounded-lg hover:border-line-strong transition-colors"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ember-500/30 to-ember-800/30 flex items-center justify-center font-mono text-ember-500 text-lg">
            {student.name.split(' ').map((n: string) => n[0]).join('')}
          </div>
          <div>
            <p className="font-medium ink-1">{student.name}</p>
            <p className="font-mono text-[11px] text-ink-3">{student.id}</p>
          </div>
        </div>
        <Button
          variant={isShortlisted ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => onToggleShortlist(student)}
          className="h-8"
        >
          {isShortlisted ? <Check className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          {isShortlisted ? 'Shortlisted' : 'Shortlist'}
        </Button>
      </div>

      <div className="mb-3">
        <p className="text-small ink-2">{student.department} · CGPA {student.cgpa} · {student.activeBacklogs} backlog{student.activeBacklogs !== 1 ? 's' : ''}</p>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {verifiedSkills.map(([skillId, skill]: [string, any]) => (
          <Tooltip key={skillId} content={`${getSkill(skillId)?.label || skillId} — Verified (${formatConfidence(skill.confidence)})`} side="top">
            <Badge skillState={SkillState.VERIFIED} dot size="sm">{skillId.replace('esco:', '').toUpperCase()}</Badge>
          </Tooltip>
        ))}
        {Object.entries(student.skills).filter(([_, s]: [string, any]) => s.state !== SkillState.VERIFIED).length > 0 && (
          <Tooltip content="Claimed / In-progress skills hidden for brevity" side="top">
            <Badge variant="mono" size="sm">+{Object.entries(student.skills).filter(([_, s]: [string, any]) => s.state !== SkillState.VERIFIED).length} more</Badge>
          </Tooltip>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="flex-1" onClick={() => { onViewDetails(student); setEvidenceDrawerOpen(true); }}>
          <Eye className="w-4 h-4" /> View Evidence
        </Button>
        <Tooltip content="Why this candidate?" side="top">
          <Button variant="ghost" size="sm" iconLeft={<Shield />} className="h-8 px-3">
            Explain
          </Button>
        </Tooltip>
      </div>
    </motion.div>
  );
}

function EvidenceDrawer({ student, onClose }: any) {
  const verifiedSkills = Object.entries(student.skills)
    .filter(([_, s]: [string, any]) => s.state === SkillState.VERIFIED);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium ink-1">{student.name}</p>
          <p className="text-small ink-2">{student.id} · {student.department}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4" /></Button>
      </div>

      <div className="space-y-4">
        {verifiedSkills.map(([skillId, skill]: [string, any]) => (
          <Card key={skillId}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium ink-1">{getSkill(skillId)?.label || skillId}</p>
                  <p className="font-mono text-[11px] text-ink-3">{skillId}</p>
                </div>
                <Badge skillState={SkillState.VERIFIED} dot>Verified · {formatConfidence(skill.confidence)}</Badge>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-small">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">Method</p>
                  <p className="ink-1">Repo Mutation</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">Verified</p>
                  <p className="ink-1">{new Date(skill.lastUpdated).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">Expires</p>
                  <p className="ink-1">{skill.expiresAt ? new Date(skill.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {skill.evidenceIds.map((id: string, i: number) => (
                  <Badge key={i} variant="mono" size="sm">{id}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="pt-4 border-t border-line">
        <Button className="w-full" iconLeft={<Download />}>Download Proof-Carrying Resume</Button>
      </div>
    </div>
  );
}

function ShortlistBoard({ shortlist, onToggleShortlist }: any) {
  const columns = [
    { id: 'suggested', label: 'Suggested', items: shortlist.slice(0, 6) },
    { id: 'shortlisted', label: 'Shortlisted', items: shortlist.slice(0, 4) },
    { id: 'interview', label: 'Interview', items: shortlist.slice(0, 3) },
    { id: 'offer', label: 'Offer', items: shortlist.slice(0, 1) },
  ];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map(col => (
        <motion.div
          key={col.id}
          className="w-72 flex-shrink-0 bg-bg-1 border-hairline rounded-lg flex flex-col"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="p-4 border-b border-line">
            <div className="flex items-center justify-between">
              <h3 className="font-medium ink-1">{col.label}</h3>
              <Badge variant="mono" size="sm">{col.items.length}</Badge>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {col.items.map((student: any, i: number) => (
              <motion.div
                key={student.id}
                className="p-3 bg-bg-0 border-hairline rounded-lg cursor-grab active:cursor-grabbing"
                whileDrag={{ scale: 1.02, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
                drag
              >
                <p className="font-medium ink-1">{student.name}</p>
                <p className="font-mono text-[11px] text-ink-3">{student.id}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {Object.entries(student.skills).filter(([_, s]: [string, any]) => s.state === SkillState.VERIFIED).slice(0, 3).map(([skillId]: [string, any]) => (
                    <Badge key={skillId} skillState={SkillState.VERIFIED} dot size="sm">{skillId.replace('esco:', '').toUpperCase()}</Badge>
                  ))}
                </div>
              </motion.div>
            ))}
            {col.items.length === 0 && (
              <p className="text-center text-ink-3 py-8 text-small">Drop candidates here</p>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ScheduleOffers() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interview Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { candidate: 'Ananya Kulkarni', date: 'Dec 14, 2026', time: '10:00 AM', stage: 'Technical Interview', status: 'Scheduled' },
              { candidate: 'Rahul Sharma', date: 'Dec 14, 2026', time: '11:30 AM', stage: 'Technical Interview', status: 'Scheduled' },
              { candidate: 'Priya Deshmukh', date: 'Dec 15, 2026', time: '10:00 AM', stage: 'HR Interview', status: 'Pending' },
            ].map((item, i) => (
              <div key={i} className="p-4 bg-bg-1 border-hairline rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium ink-1">{item.candidate}</p>
                  <p className="text-small ink-2">{item.stage} · {item.date} · {item.time}</p>
                </div>
                <Badge eligibility={item.status === 'Scheduled' ? 'eligible' : 'pending'} dot>{item.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offer Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-body ink-2">No offers extended yet</p>
        </CardContent>
      </Card>
    </div>
  );
}

function RoleIntake() {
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
    </div>
  );
}