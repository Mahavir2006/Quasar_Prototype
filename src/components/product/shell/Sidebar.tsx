'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ChevronLeft, ChevronRight, User, Briefcase, Users, Shield, Zap, Database, GitBranch, Users as UsersIcon, Settings, Calendar, FileText, BarChart, ShieldCheck } from 'lucide-react';
import { PersonaType, SectionId } from '@/lib/labels';

const SIDEBAR_ITEMS: Record<PersonaType, Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }>> = {
  student: [
    { id: SectionId.STUDENT_PASSPORT, label: 'Passport', icon: Shield },
    { id: SectionId.STUDENT_RESUME, label: 'Resume', icon: FileText },
    { id: SectionId.STUDENT_SKILL_GAP, label: 'Skill Gap', icon: Zap },
    { id: SectionId.STUDENT_LEARNING_PATH, label: 'Learning Path', icon: Database },
    { id: SectionId.STUDENT_MOCK_DRIVE, label: 'Mock Drive', icon: GitBranch },
    { id: SectionId.STUDENT_DRIVES_APPEALS, label: 'Drives & Appeals', icon: ShieldCheck },
    { id: SectionId.STUDENT_PRIVACY_CONSENT, label: 'Privacy & Consent', icon: Settings },
  ],
  officer: [
    { id: SectionId.OFFICER_COHORT, label: 'Cohort', icon: UsersIcon },
    { id: SectionId.OFFICER_WIND_TUNNEL, label: 'Wind Tunnel', icon: Zap },
    { id: SectionId.OFFICER_POLICY_STUDIO, label: 'Policy Studio', icon: Database },
    { id: SectionId.OFFICER_APPROVAL_GATE, label: 'ApprovalGate', icon: ShieldCheck },
    { id: SectionId.OFFICER_DRIVE_CALENDAR, label: 'Drive Calendar', icon: Calendar },
    { id: SectionId.OFFICER_DEMAND, label: 'Demand (JD Profiler)', icon: FileText },
    { id: SectionId.OFFICER_MOCK_SETUP, label: 'Mock Setup', icon: GitBranch },
    { id: SectionId.OFFICER_GOVERNANCE, label: 'Governance', icon: Shield },
    { id: SectionId.OFFICER_REPORTS, label: 'Reports', icon: BarChart },
  ],
  recruiter: [
    { id: SectionId.RECRUITER_CANDIDATES, label: 'Candidates', icon: UsersIcon },
    { id: SectionId.RECRUITER_SHORTLIST, label: 'Shortlist', icon: Briefcase },
    { id: SectionId.RECRUITER_SCHEDULE_OFFERS, label: 'Schedule & Offers', icon: Calendar },
    { id: SectionId.RECRUITER_ROLE_INTAKE, label: 'Role Intake', icon: FileText },
  ],
};

const PERSONA_ICONS = {
  student: User,
  officer: Briefcase,
  recruiter: Users,
};

interface SidebarProps {
  persona: PersonaType;
  section: string;
  onSectionChange: (section: string) => void;
  collapsed: boolean;
}

export function Sidebar({ persona, section, onSectionChange, collapsed }: SidebarProps) {
  const items = SIDEBAR_ITEMS[persona];
  const PersonaIcon = PERSONA_ICONS[persona];

  return (
    <motion.aside
      className={twMerge(clsx(
        'fixed left-0 top-0 z-[40] h-screen bg-bg-0 border-r border-line flex flex-col transition-all duration-300 ease',
        collapsed ? 'w-18' : 'w-64'
      ))}
      initial={{ width: collapsed ? 72 : 260 }}
      animate={{ width: collapsed ? 72 : 260 }}
      style={{ width: collapsed ? 72 : 260 }}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-line">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <PersonaIcon className="w-6 h-6 text-ember-500" />
            <span className="font-semibold text-ink-1">AXIOM</span>
          </div>
        )}
        <motion.button
          onClick={() => window.dispatchEvent(new CustomEvent('sidebar-toggle'))}
          className="p-1.5 rounded-lg text-ink-3 hover:text-ink-1 hover:bg-bg-2 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          whileTap={{ scale: 0.9 }}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </motion.button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label="Main navigation">
        {items.map((item, i) => {
          const Icon = item.icon;
          const isActive = section === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={twMerge(clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium font-sans transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0',
                isActive
                  ? 'bg-bg-2 text-ink-1 shadow-sm'
                  : 'text-ink-3 hover:text-ink-1 hover:bg-bg-1'
              ))}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              whileHover={{ x: collapsed ? 0 : 4 }}
              whileTap={{ scale: 0.98 }}
              layoutId={`nav-${item.id}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span className="flex-1 text-left whitespace-nowrap">{item.label}</span>}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-line">
        {!collapsed && (
          <div className="text-center text-small ink-3">
            VPPCOE&VA · Batch 2027
          </div>
        )}
      </div>
    </motion.aside>
  );
}