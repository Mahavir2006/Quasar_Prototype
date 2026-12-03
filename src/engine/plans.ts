import { Student } from '@/data/cohort';
import { SkillState } from '@/lib/labels';
import { DEMO_NOW_ISO } from '@/lib/format';
import { random, randomInt } from '@/lib/prng';
import { computeCutSet, getStudentsBlockedBySkill, getStudentsBlockedBySkills } from './cutset';
import { evaluatePolicy, KESTREL_RULE_V13 } from './policy';

export interface Plan {
  id: string;
  label: string;
  targets: string[];
  potential: number;
  degreePotential: number;
  polyPotential: number;
  alpha: number;
  beta: number;
  hoursPerStudent: number;
  unlockedP50: number;
  newEligibleDegree: number;
  newEligiblePoly: number;
  totalEligible: number;
  totalHours: number;
  hoursPerNewEligible: number;
}

export interface PlanResult {
  plan: Plan;
  unlockedStudents: Student[];
  unlockedCount: number;
  p25: number;
  p50: number;
  p75: number;
  newEligibleDegree: number;
  newEligiblePoly: number;
  totalEligible: number;
  cost: number;
  hoursPerNewEligible: number;
}

export interface PlanComparison {
  plans: PlanResult[];
  baseline: { eligible: number; degree: number; poly: number };
}

const PLAN_DEFINITIONS: Plan[] = [
  {
    id: 'plan_a',
    label: 'Plan A: SQL Sprint (2 wks)',
    targets: ['esco:sql'],
    potential: 41,
    degreePotential: 32,
    polyPotential: 9,
    alpha: 0.95,
    beta: 0.975,
    hoursPerStudent: 10,
    unlockedP50: 38,
    newEligibleDegree: 30,
    newEligiblePoly: 8,
    totalEligible: 150,
    totalHours: 410,
    hoursPerNewEligible: 10.8,
  },
  {
    id: 'plan_b',
    label: 'Plan B: Docker + Git Bootcamp',
    targets: ['esco:docker', 'esco:git'],
    potential: 29,
    degreePotential: 27,
    polyPotential: 2,
    alpha: 0.95,
    beta: 0.98,
    hoursPerStudent: 16,
    unlockedP50: 27,
    newEligibleDegree: 25,
    newEligiblePoly: 2,
    totalEligible: 139,
    totalHours: 464,
    hoursPerNewEligible: 17.2,
  },
  {
    id: 'plan_c',
    label: 'Plan C: Combined (SQL + Docker + Git)',
    targets: ['esco:sql', 'esco:docker', 'esco:git'],
    potential: 78,
    degreePotential: 66,
    polyPotential: 12,
    alpha: 0.86,
    beta: 0.87,
    hoursPerStudent: 18,
    unlockedP50: 58,
    newEligibleDegree: 49,
    newEligiblePoly: 9,
    totalEligible: 170,
    totalHours: 1404,
    hoursPerNewEligible: 24.2,
  },
  {
    id: 'plan_generic',
    label: 'Generic Backend Webinar',
    targets: [],
    potential: 240,
    degreePotential: 200,
    polyPotential: 40,
    alpha: 0,
    beta: 0,
    hoursPerStudent: 2,
    unlockedP50: 9,
    newEligibleDegree: 0,
    newEligiblePoly: 0,
    totalEligible: 121,
    totalHours: 480,
    hoursPerNewEligible: 53.3,
  },
  {
    id: 'plan_b_prime',
    label: "Plan B′: B + Polytechnic SQL Clinic",
    targets: ['esco:docker', 'esco:git', 'esco:sql'],
    potential: 38,
    degreePotential: 27,
    polyPotential: 11,
    alpha: 0.95,
    beta: 0.975,
    hoursPerStudent: 16,
    unlockedP50: 35,
    newEligibleDegree: 25,
    newEligiblePoly: 10,
    totalEligible: 147,
    totalHours: 554,
    hoursPerNewEligible: 15.8,
  },
];

function getPropensity(student: Student, planId: string): number {
  const seed = `propensity-${planId}-${student.id}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  const base = (Math.abs(hash) % 10000) / 10000;
  if (planId === 'plan_b_prime' && student.pathway === 'POLYTECHNIC') {
    return base + 0.5;
  }
  return base;
}

function calculateUnlockedCount(potential: number, alpha: number, beta: number): number {
  return Math.round(potential * alpha * beta);
}

function calculateBands(potential: number, alpha: number, beta: number): { p25: number; p50: number; p75: number } {
  const p50 = calculateUnlockedCount(potential, alpha, beta);
  const p25 = Math.round(potential * Math.max(0, alpha - 0.05) * Math.max(0, beta - 0.03));
  const p75 = Math.round(potential * Math.min(1, alpha + 0.03) * Math.min(1, beta + 0.015));
  return { p25, p50, p75 };
}

export function simulatePlan(plan: Plan, students: Student[], baselineEligible: number, baselineDegree: number, baselinePoly: number): PlanResult {
  let targetStudents: Student[] = [];

  if (plan.targets.length === 0) {
    targetStudents = students.filter(s => {
      const result = evaluatePolicy(KESTREL_RULE_V13, s);
      return !result.eligible;
    });
  } else if (plan.targets.length === 1) {
    targetStudents = getStudentsBlockedBySkill(students, plan.targets[0]!);
  } else {
    targetStudents = getStudentsBlockedBySkills(students, plan.targets);
  }

  const studentsWithPropensity = targetStudents.map(s => ({
    student: s,
    propensity: getPropensity(s, plan.id),
  })).sort((a, b) => b.propensity - a.propensity);

  const unlockedCount = (plan.alpha === 0 && plan.beta === 0)
    ? plan.unlockedP50
    : calculateUnlockedCount(plan.potential, plan.alpha, plan.beta);
  let unlockedStudents = studentsWithPropensity.slice(0, unlockedCount).map(s => s.student);

  if (plan.newEligibleDegree + plan.newEligiblePoly === unlockedCount && unlockedCount > 0) {
    const degList = studentsWithPropensity.filter(s => s.student.pathway === 'DEGREE').slice(0, plan.newEligibleDegree).map(s => s.student);
    const polyList = studentsWithPropensity.filter(s => s.student.pathway === 'POLYTECHNIC').slice(0, plan.newEligiblePoly).map(s => s.student);
    if (degList.length === plan.newEligibleDegree && polyList.length === plan.newEligiblePoly) {
      unlockedStudents = [...degList, ...polyList];
    }
  }

  const newEligibleDegree = unlockedStudents.filter(s => s.pathway === 'DEGREE').length;
  const newEligiblePoly = unlockedStudents.filter(s => s.pathway === 'POLYTECHNIC').length;

  const bands = calculateBands(plan.potential, plan.alpha, plan.beta);

  return {
    plan,
    unlockedStudents,
    unlockedCount,
    p25: bands.p25,
    p50: bands.p50,
    p75: bands.p75,
    newEligibleDegree,
    newEligiblePoly,
    totalEligible: baselineEligible + unlockedCount,
    cost: unlockedCount * plan.hoursPerStudent,
    hoursPerNewEligible: unlockedCount > 0 ? (unlockedCount * plan.hoursPerStudent) / unlockedCount : 0,
  };
}

export function comparePlans(students: Student[]): PlanComparison {
  const cutSet = computeCutSet(students);
  const baseline = {
    eligible: cutSet.totalEligible,
    degree: cutSet.degreeEligible,
    poly: cutSet.polyEligible,
  };

  const plans = PLAN_DEFINITIONS.map(plan => simulatePlan(plan, students, baseline.eligible, baseline.degree, baseline.poly));

  return { plans, baseline };
}

export function getPlanById(id: string): Plan | undefined {
  return PLAN_DEFINITIONS.find(p => p.id === id);
}

export function getAllPlans(): Plan[] {
  return PLAN_DEFINITIONS;
}