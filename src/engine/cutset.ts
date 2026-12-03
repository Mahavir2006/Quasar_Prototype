import { Student } from '@/data/cohort';
import { SkillState } from '@/lib/labels';
import { DEMO_NOW_ISO } from '@/lib/format';
import { SKILL_IDS } from '@/data/skills';
import { evaluatePolicy, KESTREL_RULE_V13 } from './policy';

export interface BlockerSet {
  skills: string[];
  count: number;
  degreeCount: number;
  polyCount: number;
}

export interface CutSetResult {
  singleSkillUnlocks: Record<string, number>;
  blockerSets: BlockerSet[];
  academicBlocked: number;
  skillBlocked: number;
  totalEligible: number;
  degreeEligible: number;
  polyEligible: number;
}

function passesAcademicGate(student: Student, minCgpa: number, maxBacklogs: number): boolean {
  return student.cgpa >= minCgpa && student.activeBacklogs <= maxBacklogs;
}

function getMissingVerifiedSkills(student: Student, requiredSkills: string[]): string[] {
  return requiredSkills.filter(skillId => {
    const skill = student.skills[skillId];
    return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7 || (skill.expiresAt && new Date(skill.expiresAt) < new Date(DEMO_NOW_ISO));
  });
}

export function computeCutSet(students: Student[], rule = KESTREL_RULE_V13): CutSetResult {
  const requiredSkills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
  const minCgpa = 7.5;
  const maxBacklogs = 0;

  let academicBlocked = 0;
  let skillBlocked = 0;
  let degreeEligible = 0;
  let polyEligible = 0;
  let totalEligible = 0;

  const singleSkillUnlocks: Record<string, number> = {};
  for (const skillId of requiredSkills) {
    singleSkillUnlocks[skillId] = 0;
  }

  const blockerSetMap = new Map<string, { count: number; degree: number; poly: number }>();

  for (const student of students) {
    const isDegree = student.pathway === 'DEGREE';
    const academicPass = passesAcademicGate(student, minCgpa, maxBacklogs);

    if (!academicPass) {
      academicBlocked++;
      continue;
    }

    const missingSkills = getMissingVerifiedSkills(student, requiredSkills);

    if (missingSkills.length === 0) {
      totalEligible++;
      if (isDegree) degreeEligible++; else polyEligible++;
      continue;
    }

    skillBlocked++;

    if (missingSkills.length === 1) {
      const onlySkill = missingSkills[0]!;
      singleSkillUnlocks[onlySkill] = (singleSkillUnlocks[onlySkill] ?? 0) + 1;
    }

    const key = missingSkills.sort().join(',');
    const existing = blockerSetMap.get(key) || { count: 0, degree: 0, poly: 0 };
    existing.count++;
    if (isDegree) existing.degree++; else existing.poly++;
    blockerSetMap.set(key, existing);
  }

  const blockerSets: BlockerSet[] = Array.from(blockerSetMap.entries())
    .map(([skills, data]) => ({
      skills: skills.split(',').filter(Boolean),
      count: data.count,
      degreeCount: data.degree,
      polyCount: data.poly,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    singleSkillUnlocks,
    blockerSets,
    academicBlocked,
    skillBlocked,
    totalEligible,
    degreeEligible,
    polyEligible,
  };
}

export function computeUnlockCounts(students: Student[]): Record<string, number> {
  const result = computeCutSet(students);
  return result.singleSkillUnlocks;
}

export function getStudentsBlockedBySkill(students: Student[], skillId: string): Student[] {
  const requiredSkills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
  const minCgpa = 7.5;
  const maxBacklogs = 0;

  return students.filter(student => {
    if (!passesAcademicGate(student, minCgpa, maxBacklogs)) return false;
    const missingSkills = getMissingVerifiedSkills(student, requiredSkills);
    return missingSkills.length === 1 && missingSkills[0] === skillId;
  });
}

export function getStudentsBlockedBySkills(students: Student[], skillIds: string[]): Student[] {
  const requiredSkills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
  const minCgpa = 7.5;
  const maxBacklogs = 0;

  return students.filter(student => {
    if (!passesAcademicGate(student, minCgpa, maxBacklogs)) return false;
    const missingSkills = getMissingVerifiedSkills(student, requiredSkills);
    return missingSkills.length > 0 && missingSkills.every(s => skillIds.includes(s));
  });
}