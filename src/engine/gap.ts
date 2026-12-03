import { Student } from '@/data/cohort';
import { SkillState, GapType, GapTypeLabel } from '@/lib/labels';
import { SKILLS } from '@/data/skills';
import { DEMO_NOW_ISO } from '@/lib/format';

export interface GapItem {
  skillId: string;
  skillLabel: string;
  gapType: GapType;
  gapTypeLabel: string;
  required: boolean;
  weight: number;
  currentState: SkillState;
  targetState: SkillState;
  impact: number;
  recommendedAction: string;
  estimatedHours: number;
  proofArtifactType: string;
}

export interface GapDiagnosisResult {
  gaps: GapItem[];
  actualSkillGaps: GapItem[];
  evidenceGaps: GapItem[];
  recencyGaps: GapItem[];
  summary: {
    total: number;
    byType: Record<GapType, number>;
    byPriority: number[];
  };
}

function classifyGap(
  studentState: SkillState,
  required: boolean,
  expired: boolean
): GapType {
  if (studentState === SkillState.EXPIRED) {
    return GapType.RECENCY_GAP;
  }
  if (studentState === SkillState.VERIFIED) {
    return GapType.ACTUAL_SKILL_GAP;
  }
  if (studentState === SkillState.EVIDENCE_LINKED || studentState === SkillState.OBSERVED || studentState === SkillState.CLAIMED) {
    return GapType.EVIDENCE_GAP;
  }
  return GapType.ACTUAL_SKILL_GAP;
}

function getRecommendedAction(gapType: GapType, skillId: string): string {
  const skill = SKILLS.find(s => s.id === skillId);
  const skillLabel = skill?.label || skillId;

  switch (gapType) {
    case GapType.ACTUAL_SKILL_GAP:
      return `Complete proof-producing mini-project for ${skillLabel} with rubric-based assessment`;
    case GapType.EVIDENCE_GAP:
      return `Schedule Repo-Mutation or Artifact Viva for ${skillLabel}; request mentor attestation if applicable`;
    case GapType.RECENCY_GAP:
      return `Complete Refresh Micro-Task or targeted Mock retake for ${skillLabel}`;
    default:
      return `Address ${skillLabel} gap through appropriate learning task`;
  }
}

function getProofArtifactType(gapType: GapType): string {
  switch (gapType) {
    case GapType.ACTUAL_SKILL_GAP:
      return 'Mini-project + Rubric';
    case GapType.EVIDENCE_GAP:
      return 'Repo-Mutation / Artifact Viva / Mentor Sign-off';
    case GapType.RECENCY_GAP:
      return 'Refresh Task / Mock Retake';
    default:
      return 'Evidence Artifact';
  }
}

function getEstimatedHours(gapType: GapType, required: boolean): number {
  const baseHours = required ? 16 : 8;
  switch (gapType) {
    case GapType.ACTUAL_SKILL_GAP:
      return baseHours + 8;
    case GapType.EVIDENCE_GAP:
      return baseHours;
    case GapType.RECENCY_GAP:
      return baseHours / 2;
    default:
      return baseHours;
  }
}

function calculateImpact(required: boolean, weight: number, currentState: SkillState): number {
  const stateWeights: Record<SkillState, number> = {
    [SkillState.CLAIMED]: 1.0,
    [SkillState.OBSERVED]: 0.8,
    [SkillState.EVIDENCE_LINKED]: 0.6,
    [SkillState.EXPIRED]: 0.7,
    [SkillState.VERIFIED]: 0,
  };
  const baseImpact = required ? weight * 2 : weight;
  return baseImpact * (stateWeights[currentState] || 1);
}

export function diagnoseGaps(student: Student, role: string): GapDiagnosisResult {
  const roleSkills = getRoleSkills(role);
  const allSkillIds = [...roleSkills.required, ...roleSkills.preferred];

  const gaps: GapItem[] = [];

  for (const skillId of allSkillIds) {
    const skill = student.skills[skillId];
    const currentState = skill?.state || SkillState.CLAIMED;
    const confidence = skill?.confidence ?? 0;
    const expired = Boolean(skill?.expiresAt && new Date(skill.expiresAt) < new Date(DEMO_NOW_ISO));
    const required = roleSkills.required.includes(skillId);
    const weight = required ? 2 : 1;

    if (currentState === SkillState.VERIFIED && !expired) continue;

    const gapType = classifyGap(currentState, required, expired);
    const skillInfo = SKILLS.find(s => s.id === skillId);
    const skillLabel = skillInfo?.label || skillId;

    const impact = calculateImpact(required, weight, currentState);

    gaps.push({
      skillId,
      skillLabel,
      gapType,
      gapTypeLabel: GapTypeLabel[gapType],
      required,
      weight,
      currentState,
      targetState: SkillState.VERIFIED,
      impact,
      recommendedAction: getRecommendedAction(gapType, skillId),
      estimatedHours: getEstimatedHours(gapType, required),
      proofArtifactType: getProofArtifactType(gapType),
    });
  }

  gaps.sort((a, b) => b.impact - a.impact);

  const actualSkillGaps = gaps.filter(g => g.gapType === GapType.ACTUAL_SKILL_GAP);
  const evidenceGaps = gaps.filter(g => g.gapType === GapType.EVIDENCE_GAP);
  const recencyGaps = gaps.filter(g => g.gapType === GapType.RECENCY_GAP);

  return {
    gaps,
    actualSkillGaps,
    evidenceGaps,
    recencyGaps,
    summary: {
      total: gaps.length,
      byType: {
        [GapType.ACTUAL_SKILL_GAP]: actualSkillGaps.length,
        [GapType.EVIDENCE_GAP]: evidenceGaps.length,
        [GapType.RECENCY_GAP]: recencyGaps.length,
      },
      byPriority: gaps.map(g => g.impact),
    },
  };
}

function getRoleSkills(role: string): { required: string[]; preferred: string[] } {
  const roleSkills: Record<string, { required: string[]; preferred: string[] }> = {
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
      preferred: ['esco:cloud-basics', 'esco:python', 'esco:system-design'],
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

  return roleSkills[role] || { required: [], preferred: [] };
}

export function getInstitutionCoverage(students: Student[]): Record<string, number> {
  const coverage: Record<string, number> = {};

  for (const skill of SKILLS) {
    let verifiedCount = 0;
    for (const student of students) {
      const skillData = student.skills[skill.id];
      if (skillData?.state === SkillState.VERIFIED && (!skillData.expiresAt || new Date(skillData.expiresAt) > new Date())) {
        verifiedCount++;
      }
    }
    coverage[skill.id] = students.length > 0 ? verifiedCount / students.length : 0;
  }

  return coverage;
}