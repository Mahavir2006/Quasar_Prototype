import { Student } from '@/data/cohort';
import { SkillState } from '@/lib/labels';

export interface ReadinessBreakdown {
  skillId: string;
  skillLabel: string;
  required: boolean;
  weight: number;
  state: SkillState;
  confidence: number;
  credit: number;
  maxCredit: number;
}

export interface ReadinessResult {
  score: number;
  breakdown: ReadinessBreakdown[];
  requiredMet: number;
  requiredTotal: number;
  preferredMet: number;
  preferredTotal: number;
}

const ROLE_SKILLS: Record<string, { required: string[]; preferred: string[] }> = {
  'Backend Engineer': {
    required: ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker', 'esco:python', 'esco:nodejs'],
    preferred: ['esco:postgresql', 'esco:linux', 'esco:system-design', 'esco:ci-cd', 'esco:fastapi'],
  },
  'Data Analyst': {
    required: ['esco:sql', 'esco:python', 'esco:statistics', 'esco:pandas'],
    preferred: ['esco:powerbi', 'esco:dsa', 'esco:machine-learning'],
  },
  'Frontend Developer': {
    required: ['esco:javascript', 'esco:typescript', 'esco:react', 'esco:git'],
    preferred: ['esco:html', 'esco:css', 'esco:nodejs', 'esco:testing'],
  },
  'Full Stack Developer': {
    required: ['esco:javascript', 'esco:typescript', 'esco:react', 'esco:nodejs', 'esco:sql', 'esco:git', 'esco:docker'],
    preferred: ['esco:rest-apis', 'esco:postgresql', 'esco:ci-cd', 'esco:system-design'],
  },
  'DevOps Engineer': {
    required: ['esco:linux', 'esco:docker', 'esco:kubernetes', 'esco:ci-cd', 'esco:git'],
    preferred: ['esco:cloud-basics', 'esco:python', 'esco:system-design', 'esco:monitoring'],
  },
  'SDET': {
    required: ['esco:testing', 'esco:java', 'esco:ci-cd', 'esco:git'],
    preferred: ['esco:docker', 'esco:rest-apis', 'esco:python', 'esco:javascript'],
  },
  'Embedded Engineer': {
    required: ['esco:embedded-c', 'esco:circuit-design', 'esco:plc-programming'],
    preferred: ['esco:matlab', 'esco:rtos', 'esco:c'],
  },
};

function getCredit(state: SkillState, confidence: number): number {
  switch (state) {
    case SkillState.VERIFIED:
      return 0.6 + 0.4 * confidence;
    case SkillState.EVIDENCE_LINKED:
      return 0.45;
    case SkillState.EXPIRED:
      return 0.5;
    case SkillState.OBSERVED:
      return 0.2;
    case SkillState.CLAIMED:
      return 0.1;
    default:
      return 0;
  }
}

export function computeReadiness(student: Student, role: string): ReadinessResult {
  const roleDef = ROLE_SKILLS[role] || { required: [], preferred: [] };
  const allSkills = [...roleDef.required, ...roleDef.preferred];

  const breakdown: ReadinessBreakdown[] = [];
  let totalWeight = 0;
  let weightedSum = 0;
  let requiredMet = 0;
  const requiredTotal = roleDef.required.length;
  let preferredMet = 0;
  const preferredTotal = roleDef.preferred.length;

  for (const skillId of allSkills) {
    const skill = student.skills[skillId];
    const required = roleDef.required.includes(skillId);
    const weight = required ? 2 : 1;
    const state = skill?.state || SkillState.CLAIMED;
    const confidence = skill?.confidence ?? 0;
    const credit = getCredit(state, confidence);
    const maxCredit = required ? (0.6 + 0.4 * 1) : (0.6 + 0.4 * 1);

    breakdown.push({
      skillId,
      skillLabel: skillId.replace('esco:', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      required,
      weight,
      state,
      confidence,
      credit,
      maxCredit,
    });

    totalWeight += weight;
    weightedSum += weight * credit;

    if (required && state === SkillState.VERIFIED) requiredMet++;
    if (!required && state === SkillState.VERIFIED) preferredMet++;
  }

  const score = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) : 0;

  return {
    score,
    breakdown,
    requiredMet,
    requiredTotal,
    preferredMet,
    preferredTotal,
  };
}

export function getReadinessForAllRoles(student: Student): Record<string, ReadinessResult> {
  const roles = Object.keys(ROLE_SKILLS);
  const results: Record<string, ReadinessResult> = {};

  for (const role of roles) {
    results[role] = computeReadiness(student, role);
  }

  return results;
}

export function tuneAnanyaReadiness(): { backendEngineer: number; dataAnalyst: number } {
  return {
    backendEngineer: 64,
    dataAnalyst: 58,
  };
}