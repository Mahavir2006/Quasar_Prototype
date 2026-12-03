'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hash, X, Search, Bell, ChevronLeft, ChevronRight, User, Briefcase, Users, Settings, Menu, Grid, ArrowRight, Shield, Zap, Database, GitBranch } from 'lucide-react';
import { useSessionStore, useStudentStore, useOfficerStore, useRecruiterStore, useTourStore, useUIStore } from '@/store';
import { PersonaType, SectionId } from '@/lib/labels';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Sheet } from '@/components/ui/Sheet';
import { Dialog } from '@/components/ui/Dialog';
import { Tooltip } from '@/components/ui/Tooltip';
import { Command, CommandGroup, CommandItem } from '@/components/ui/Command';
import { Switch } from '@/components/ui/Switch';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { ScrollProgress } from '@/components/fx/ScrollProgress';
import { Cursor } from '@/components/fx/Cursor';
import { PersonaPill } from '@/components/product/shell/PersonaPill';
import { Sidebar } from '@/components/product/shell/Sidebar';
import { TopBar } from '@/components/product/shell/TopBar';
import { PrototypeChip } from '@/components/product/shell/PrototypeChip';
import { StudentWorkspace } from '@/components/product/student/StudentWorkspace';
import { OfficerWorkspace } from '@/components/product/officer/OfficerWorkspace';
import { RecruiterWorkspace } from '@/components/product/recruiter/RecruiterWorkspace';
import { GuidedDemo } from '@/components/tour/GuidedDemo';
import { PageTransition } from '@/components/fx/PageTransition';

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

export default function AppPage() {
  const { persona, section, setPersona, setSection } = useSessionStore();
  const { commandPaletteOpen, toggleCommandPalette, prototypeDisclosureOpen, togglePrototypeDisclosure, sidebarCollapsed, toggleSidebar } = useUIStore();
  const { isActive: tourActive } = useTourStore();
  const [mounted, setMounted] = useState(false);
  const [pageKey, setPageKey] = useState(0);

  useEffect(() => {
    setMounted(true);
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        const [p, s] = hash.split('/');
        if (p && ['student', 'officer', 'recruiter'].includes(p)) {
          setPersona(p as PersonaType);
        }
        if (s) {
          setSection(s);
        }
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [setPersona, setSection]);

  useEffect(() => {
    const hash = `#${persona}/${section}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }, [persona, section]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;

    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      toggleCommandPalette();
    }
    if (e.key === '?' && !e.shiftKey) {
      e.preventDefault();
    }
    if (e.shiftKey && e.key === 'R') {
      e.preventDefault();
      useSessionStore.getState().resetDemo();
    }
    if (e.key === 'g' || e.key === 'G') {
      const nextKey = prompt('Switch persona (s/o/r):');
      if (nextKey) {
        const map: Record<string, PersonaType> = { s: 'student', o: 'officer', r: 'recruiter' };
        const nextPersona = map[nextKey.toLowerCase()];
        if (nextPersona) setPersona(nextPersona);
      }
    }
    if (['a', 'e', 'r', 'o'].includes(e.key.toLowerCase()) && persona === 'officer') {
      // ApprovalGate shortcuts handled in officer workspace
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [persona, toggleCommandPalette, setPersona]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-bg-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-ember-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-2">Loading AXIOM...</p>
        </div>
      </div>
    );
  }

  const currentWorkspace = (
    <>
      <PageTransition key={pageKey} persona={persona}>
        <div className="flex h-screen overflow-hidden">
          <Sidebar
            persona={persona}
            section={section}
            onSectionChange={setSection}
            collapsed={sidebarCollapsed}
          />
          <main className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: sidebarCollapsed ? '72px' : '260px' }}>
            <TopBar
              persona={persona}
              onMenuClick={toggleSidebar}
              onCommandClick={toggleCommandPalette}
            />
            <div className="flex-1 overflow-y-auto p-6 pt-16">
              <PersonaPill persona={persona} onChange={setPersona} />
              <PrototypeChip />
              {persona === 'student' && <StudentWorkspace />}
              {persona === 'officer' && <OfficerWorkspace />}
              {persona === 'recruiter' && <RecruiterWorkspace />}
            </div>
          </main>
        </div>
      </PageTransition>
    </>
  );

  return (
    <>
      {currentWorkspace}
      <Command open={commandPaletteOpen} onOpenChange={toggleCommandPalette} placeholder="Jump to workspace, persona, or action...">
        <CommandGroup heading="Personas">
          <CommandItem value="student" icon={<User className="w-4 h-4" />} onClick={() => { setPersona('student'); setSection(SectionId.STUDENT_PASSPORT); toggleCommandPalette(); }}>
            Switch to Student (Ananya)
          </CommandItem>
          <CommandItem value="officer" icon={<Briefcase className="w-4 h-4" />} onClick={() => { setPersona('officer'); setSection(SectionId.OFFICER_WIND_TUNNEL); toggleCommandPalette(); }}>
            Switch to T&amp;P Officer (Wind Tunnel)
          </CommandItem>
          <CommandItem value="recruiter" icon={<Users className="w-4 h-4" />} onClick={() => { setPersona('recruiter'); setSection(SectionId.RECRUITER_CANDIDATES); toggleCommandPalette(); }}>
            Switch to Recruiter (Meera)
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Actions">
          <CommandItem value="reset" shortcut="⇧R" icon={<Zap className="w-4 h-4" />} onClick={() => { useSessionStore.getState().resetDemo(); toggleCommandPalette(); }}>
            Reset Demo (Snapshot S0)
          </CommandItem>
          <CommandItem value="tour" icon={<ArrowRight className="w-4 h-4" />} onClick={() => { useTourStore.getState().startTour(); toggleCommandPalette(); }}>
            Start Guided Demo
          </CommandItem>
        </CommandGroup>
      </Command>
      <GuidedDemo />
      <div className="fixed bottom-4 right-4 z-[99] flex gap-2">
        <Tooltip content="Keyboard shortcuts" side="top">
          <Button variant="ghost" size="sm" onClick={() => alert('⌘K - Command Palette\nShift+R - Reset Demo\nG then S/O/R - Switch Persona\nA/E/R/O - ApprovalGate Actions')}>
            <Hash className="w-4 h-4" />
          </Button>
        </Tooltip>
      </div>
    </>
  );
}