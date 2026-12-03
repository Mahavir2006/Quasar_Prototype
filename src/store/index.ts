import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SkillState, PersonaType, SectionId, VerificationMethod, DriveCompany, ApprovalGateStatus } from '@/lib/labels';
import { COHORT, DRIVES, computeDriveEligibility, getStudentById, Student } from '@/data/cohort';
import { evaluatePolicy, KESTREL_RULE_V13 } from '@/engine/policy';
import { computeCutSet, getStudentsBlockedBySkill } from '@/engine/cutset';
import { simulatePlan, comparePlans, getAllPlans, Plan, PlanResult } from '@/engine/plans';
import { computeAllFairness, FairnessResult } from '@/engine/fairness';
import { generateInitialLedger, LedgerEvent, verifyChain, tamperEvent, LedgerVerificationResult } from '@/engine/ledger';
import { buildCredential, signCredential, verifyCredential, VerifiableCredential } from '@/engine/credentials';
import { computeReadiness, ReadinessResult } from '@/engine/readiness';
import { diagnoseGaps, GapDiagnosisResult } from '@/engine/gap';
import { generateInitialSchedule, CalendarEvent, optimizeSchedule, ScheduleResult } from '@/engine/scheduler';

const DRIVES_WITH_ELIGIBILITY = computeDriveEligibility(COHORT);
const INITIAL_LEDGER = generateInitialLedger();
const INITIAL_SCHEDULE = generateInitialSchedule();

const ANANYA = COHORT.find(s => s.id === 'VP27-CE-014') ?? COHORT[0]!;
const PRIYA = COHORT.find(s => s.pathway === 'POLYTECHNIC' && s.skills['esco:sql']?.state === SkillState.EVIDENCE_LINKED) ?? COHORT.find(s => s.pathway === 'POLYTECHNIC') ?? COHORT[0]!;

interface SessionState {
  persona: PersonaType;
  section: string;
  setPersona: (persona: PersonaType) => void;
  setSection: (section: string) => void;
  resetDemo: () => void;
}

interface StudentState {
  currentStudent: Student;
  selectedStudentId: string | null;
  verifiedSkills: Set<string>;
  consent: Record<string, boolean>;
  readiness: Record<string, ReadinessResult>;
  gaps: GapDiagnosisResult | null;
  credential: VerifiableCredential | null;
  setStudent: (student: Student) => void;
  verifySkill: (skillId: string, method: VerificationMethod, confidence: number) => void;
  revokeConsent: (scope: string) => void;
  generateCredential: () => VerifiableCredential;
  verifyCredential: (credential: VerifiableCredential) => boolean;
  setReadiness: (role: string, result: ReadinessResult) => void;
  setGaps: (result: GapDiagnosisResult) => void;
}

interface OfficerState {
  cutSet: ReturnType<typeof computeCutSet> | null;
  planResults: PlanComparison | null;
  selectedPlan: Plan | null;
  fairnessResults: ReturnType<typeof computeAllFairness> | null;
  policyVersion: number;
  ledger: LedgerEvent[];
  ledgerVerification: LedgerVerificationResult | null;
  tamperedIndex: number | null;
  schedule: CalendarEvent[];
  scheduleResult: ScheduleResult | null;
  computeCutSet: () => void;
  runPlan: (plan: Plan) => PlanResult;
  computeFairness: (eligibleIds: Set<string>) => void;
  setPolicyVersion: (version: number) => void;
  verifyLedger: () => void;
  tamperLedger: (index: number, payload: Record<string, unknown>) => void;
  restoreLedger: () => void;
  optimizeSchedule: () => void;
}

interface RecruiterState {
  searchQuery: string;
  filteredStudents: Student[];
  shortlist: Student[];
  setSearchQuery: (query: string) => void;
  filterStudents: () => void;
  toggleShortlist: (student: Student) => void;
}

interface TourState {
  isActive: boolean;
  currentStep: number;
  paused: boolean;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  pauseTour: () => void;
  resumeTour: () => void;
  endTour: () => void;
}

interface UIState {
  commandPaletteOpen: boolean;
  notifications: Array<{ id: string; message: string; type: 'info' | 'success' | 'warning' | 'error' }>;
  prototypeDisclosureOpen: boolean;
  sidebarCollapsed: boolean;
  reducedMotion: boolean;
  toggleCommandPalette: () => void;
  addNotification: (notification: Omit<UIState['notifications'][0], 'id'>) => void;
  removeNotification: (id: string) => void;
  togglePrototypeDisclosure: () => void;
  toggleSidebar: () => void;
  setReducedMotion: (value: boolean) => void;
}

type PlanComparison = ReturnType<typeof comparePlans>;

const initialStudentState: StudentState = {
  currentStudent: ANANYA,
  selectedStudentId: ANANYA.id,
  verifiedSkills: new Set(),
  consent: { ...ANANYA.consent },
  readiness: {},
  gaps: null,
  credential: null,
  setStudent: (student) => {},
  verifySkill: () => {},
  revokeConsent: () => {},
  generateCredential: () => ({} as VerifiableCredential),
  verifyCredential: () => false,
  setReadiness: () => {},
  setGaps: () => {},
};

const initialOfficerState: OfficerState = {
  cutSet: null,
  planResults: null,
  selectedPlan: null,
  fairnessResults: null,
  policyVersion: 4,
  ledger: INITIAL_LEDGER,
  ledgerVerification: null,
  tamperedIndex: null,
  schedule: INITIAL_SCHEDULE,
  scheduleResult: null,
  computeCutSet: () => {},
  runPlan: () => ({} as PlanResult),
  computeFairness: () => {},
  setPolicyVersion: () => {},
  verifyLedger: () => {},
  tamperLedger: () => {},
  restoreLedger: () => {},
  optimizeSchedule: () => {},
};

const initialRecruiterState: RecruiterState = {
  searchQuery: '',
  filteredStudents: [],
  shortlist: [],
  setSearchQuery: () => {},
  filterStudents: () => {},
  toggleShortlist: () => {},
};

const initialTourState: TourState = {
  isActive: false,
  currentStep: 0,
  paused: false,
  startTour: () => {},
  nextStep: () => {},
  prevStep: () => {},
  pauseTour: () => {},
  resumeTour: () => {},
  endTour: () => {},
};

const initialUIState: UIState = {
  commandPaletteOpen: false,
  notifications: [],
  prototypeDisclosureOpen: false,
  sidebarCollapsed: false,
  reducedMotion: false,
  toggleCommandPalette: () => {},
  addNotification: () => {},
  removeNotification: () => {},
  togglePrototypeDisclosure: () => {},
  toggleSidebar: () => {},
  setReducedMotion: () => {},
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      persona: 'student',
      section: 'passport',
      setPersona: (persona) => set({ persona }),
      setSection: (section) => set({ section }),
      resetDemo: () => {
        useStudentStore.getState().setStudent(ANANYA);
        useOfficerStore.getState().computeCutSet();
        useOfficerStore.getState().computeFairness(new Set());
        useOfficerStore.setState({ ledger: INITIAL_LEDGER, tamperedIndex: null, policyVersion: 4 });
        useRecruiterStore.getState().filterStudents();
        useUIStore.getState().addNotification({ message: 'Demo reset to initial state', type: 'info' });
      },
    }),
    {
      name: 'axiom-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ persona: state.persona }),
    }
  )
);

export const useStudentStore = create<StudentState>((set, get) => ({
  ...initialStudentState,
  setStudent: (student) => {
    const readiness = computeReadiness(student, 'Backend Engineer');
    const gaps = diagnoseGaps(student, 'Backend Engineer');
    set({
      currentStudent: student,
      selectedStudentId: student.id,
      readiness: { 'Backend Engineer': readiness },
      gaps,
    });
  },
  verifySkill: (skillId, method, confidence) => {
    const student = get().currentStudent;
    const newSkills = { ...student.skills };
    newSkills[skillId] = {
      ...newSkills[skillId],
      state: SkillState.VERIFIED,
      confidence,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
      evidenceIds: [...(newSkills[skillId]?.evidenceIds || []), `evt-${skillId}-${Date.now()}`],
      lastUpdated: new Date().toISOString(),
    };
    const updatedStudent = { ...student, skills: newSkills };
    set({ currentStudent: updatedStudent });
    get().setStudent(updatedStudent);
    useOfficerStore.getState().computeCutSet();
    const drive = DRIVES_WITH_ELIGIBILITY.find(d => d.id === 'drv_kestrel_2027_sde');
    if (drive) {
      const eligible = getEligibleStudents([updatedStudent], drive);
      if (eligible.length > 0) {
        useUIStore.getState().addNotification({ message: 'Kestrel Systems: Now Eligible!', type: 'success' });
      }
    }
  },
  revokeConsent: (scope) => {
    const student = get().currentStudent;
    const newConsent = { ...student.consent, [scope]: false };
    const newSkills = { ...student.skills };
    if (scope === 'GITHUB_READ') {
      for (const [skillId, skill] of Object.entries(newSkills)) {
        if (skill.evidenceIds.some(id => id.startsWith('evt-') && skill.state !== SkillState.VERIFIED)) {
          newSkills[skillId] = { ...skill, state: SkillState.OBSERVED, confidence: 0.2, evidenceIds: [] };
        }
      }
    }
    const updatedStudent = { ...student, consent: newConsent, skills: newSkills };
    set({ currentStudent: updatedStudent, consent: newConsent });
    get().setStudent(updatedStudent);
    useUIStore.getState().addNotification({ message: `${scope} consent revoked`, type: 'warning' });
  },
  generateCredential: () => {
    const student = get().currentStudent;
    const credential = signCredential(buildCredential(student));
    set({ credential });
    return credential;
  },
  verifyCredential: (credential) => verifyCredential(credential),
  setReadiness: (role, result) => set((state) => ({ readiness: { ...state.readiness, [role]: result } })),
  setGaps: (result) => set({ gaps: result }),
}));

export const useOfficerStore = create<OfficerState>((set, get) => ({
  ...initialOfficerState,
  computeCutSet: () => {
    const cutSet = computeCutSet(COHORT);
    set({ cutSet });
    return cutSet;
  },
  runPlan: (plan) => {
    const result = simulatePlan(plan, COHORT, get().cutSet?.totalEligible || 112, get().cutSet?.degreeEligible || 96, get().cutSet?.polyEligible || 16);
    set((state) => ({
      planResults: {
        ...state.planResults!,
        plans: state.planResults?.plans.map(p => p.plan.id === plan.id ? result : p) || [result],
      },
      selectedPlan: plan,
    }));
    return result;
  },
  computeFairness: (eligibleIds) => {
    const fairness = computeAllFairness(COHORT, eligibleIds);
    set({ fairnessResults: fairness });
  },
  setPolicyVersion: (version) => set({ policyVersion: version }),
  verifyLedger: () => {
    const verification = verifyChain(get().ledger);
    set({ ledgerVerification: verification, tamperedIndex: null });
  },
  tamperLedger: (index, payload) => {
    const newLedger = tamperEvent(get().ledger, index, payload);
    set({ ledger: newLedger, tamperedIndex: index });
  },
  restoreLedger: () => {
    set({ ledger: INITIAL_LEDGER, tamperedIndex: null, ledgerVerification: null });
  },
  optimizeSchedule: () => {
    const result = optimizeSchedule(get().schedule);
    set({ schedule: result.events, scheduleResult: result });
  },
}));

export const useRecruiterStore = create<RecruiterState>((set, get) => ({
  ...initialRecruiterState,
  setSearchQuery: (query) => set({ searchQuery: query }),
  filterStudents: () => {
    const query = get().searchQuery.toLowerCase();
    const eligibleIds = new Set(COHORT.filter(s => s.consent.RECRUITER_DISCOVERY).map(s => s.id));
    let filtered = COHORT.filter(s => eligibleIds.has(s.id));
    if (query) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.id.toLowerCase().includes(query) ||
        Object.entries(s.skills).some(([k, v]) => v.state === SkillState.VERIFIED && k.toLowerCase().includes(query))
      );
    }
    set({ filteredStudents: filtered });
  },
  toggleShortlist: (student) => set((state) => ({
    shortlist: state.shortlist.includes(student)
      ? state.shortlist.filter(s => s !== student)
      : [...state.shortlist, student],
  })),
}));

export const useTourStore = create<TourState>((set) => ({
  ...initialTourState,
  startTour: () => set({ isActive: true, currentStep: 0, paused: false }),
  nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
  prevStep: () => set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
  pauseTour: () => set({ paused: true }),
  resumeTour: () => set({ paused: false }),
  endTour: () => set({ isActive: false, currentStep: 0, paused: false }),
}));

export const useUIStore = create<UIState>((set) => ({
  ...initialUIState,
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, { ...notification, id: `notif-${Date.now()}` }],
  })),
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id),
  })),
  togglePrototypeDisclosure: () => set((state) => ({ prototypeDisclosureOpen: !state.prototypeDisclosureOpen })),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setReducedMotion: (value) => set({ reducedMotion: value }),
}));

function getEligibleStudents(students: Student[], drive: typeof DRIVES_WITH_ELIGIBILITY[0]): Student[] {
  return students.filter(s => {
    if (s.cgpa < drive.requirements.minCgpa) return false;
    if (s.activeBacklogs > drive.requirements.maxBacklogs) return false;
    if (drive.requirements.branchFilter && !drive.requirements.branchFilter.includes(s.department)) return false;
    for (const skillId of drive.requirements.requiredSkills) {
      const skill = s.skills[skillId];
      if (!skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7) return false;
      if (skill.expiresAt && new Date(skill.expiresAt) < new Date()) return false;
    }
    return true;
  });
}

export const useAppStore = create((set) => ({
  cohort: COHORT,
  drives: DRIVES_WITH_ELIGIBILITY,
  plans: getAllPlans(),
}));

declare global {
  interface Window {
    __AXIOM_STORES__: {
      session: typeof useSessionStore;
      student: typeof useStudentStore;
      officer: typeof useOfficerStore;
      recruiter: typeof useRecruiterStore;
      tour: typeof useTourStore;
      ui: typeof useUIStore;
    };
  }
}

if (typeof window !== 'undefined') {
  window.__AXIOM_STORES__ = {
    session: useSessionStore,
    student: useStudentStore,
    officer: useOfficerStore,
    recruiter: useRecruiterStore,
    tour: useTourStore,
    ui: useUIStore,
  };
}