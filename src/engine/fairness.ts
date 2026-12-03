import { Student } from '@/data/cohort';
import { PlanResult } from './plans';

export interface FairnessGroup {
  name: string;
  total: number;
  selected: number;
  selectionRate: number;
}

export interface FairnessResult {
  groups: FairnessGroup[];
  referenceGroup: string;
  impactRatios: Record<string, number>;
  pass: boolean;
  failingGroups: string[];
  threshold: number;
}

export interface FairnessScenario {
  scenario: string;
  degreeSR: number;
  polySR: number;
  pathwayIR: number;
  pass: boolean;
}

export const FAIRNESS_SCENARIOS: FairnessScenario[] = [
  { scenario: 'Baseline', degreeSR: 0.48, polySR: 0.40, pathwayIR: 0.83, pass: true },
  { scenario: 'Plan A', degreeSR: 0.63, polySR: 0.60, pathwayIR: 0.95, pass: true },
  { scenario: 'Plan B', degreeSR: 0.605, polySR: 0.45, pathwayIR: 0.74, pass: false },
  { scenario: 'Plan C', degreeSR: 0.725, polySR: 0.625, pathwayIR: 0.86, pass: true },
  { scenario: "Plan B′", degreeSR: 0.605, polySR: 0.65, pathwayIR: 0.93, pass: true },
];

export function computeFairness(
  students: Student[],
  eligibleStudentIds: Set<string>,
  groupKey: (s: Student) => string
): FairnessResult {
  const groups = new Map<string, { total: number; selected: number }>();

  for (const student of students) {
    const group = groupKey(student);
    const existing = groups.get(group) || { total: 0, selected: 0 };
    existing.total++;
    if (eligibleStudentIds.has(student.id)) existing.selected++;
    groups.set(group, existing);
  }

  const groupArray: FairnessGroup[] = Array.from(groups.entries()).map(([name, data]) => ({
    name,
    total: data.total,
    selected: data.selected,
    selectionRate: data.total > 0 ? data.selected / data.total : 0,
  }));

  const maxSR = Math.max(...groupArray.map(g => g.selectionRate));
  const referenceGroup = groupArray.find(g => g.selectionRate === maxSR)?.name || groupArray[0]?.name || '';

  const impactRatios: Record<string, number> = {};
  const failingGroups: string[] = [];

  for (const group of groupArray) {
    const ir = maxSR > 0 ? group.selectionRate / maxSR : 1;
    impactRatios[group.name] = ir;
    if (ir < 0.8 && group.total >= 30) {
      failingGroups.push(group.name);
    }
  }

  return {
    groups: groupArray,
    referenceGroup,
    impactRatios,
    pass: failingGroups.length === 0,
    failingGroups,
    threshold: 0.8,
  };
}

export function computePathwayFairness(students: Student[], eligibleStudentIds: Set<string>): FairnessResult {
  return computeFairness(students, eligibleStudentIds, s => s.pathway);
}

export function computeDepartmentFairness(students: Student[], eligibleStudentIds: Set<string>): FairnessResult {
  return computeFairness(students, eligibleStudentIds, s => s.department);
}

export function computeGenderFairness(students: Student[], eligibleStudentIds: Set<string>): FairnessResult {
  return computeFairness(students, eligibleStudentIds, s => s.gender);
}

export function computeAllFairness(students: Student[], eligibleStudentIds: Set<string>): {
  pathway: FairnessResult;
  department: FairnessResult;
  gender: FairnessResult;
} {
  return {
    pathway: computePathwayFairness(students, eligibleStudentIds),
    department: computeDepartmentFairness(students, eligibleStudentIds),
    gender: computeGenderFairness(students, eligibleStudentIds),
  };
}

export function getSuggestedFix(
  students: Student[],
  planResult: PlanResult,
  failingGroup: string
): { planId: string; label: string; description: string } | null {
  if (failingGroup === 'POLYTECHNIC') {
    return {
      planId: 'plan_b_prime',
      label: "Plan B′: B + Polytechnic SQL Clinic with NSQF Mentor Co-sign",
      description: 'Adds targeted SQL intervention for polytechnic students using mentor attestation pathway',
    };
  }
  return null;
}

export function formatImpactRatio(ratio: number): string {
  return `${(ratio * 100).toFixed(0)}%`;
}

export function formatSelectionRate(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}