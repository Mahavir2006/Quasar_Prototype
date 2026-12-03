import { Student } from '@/data/cohort';
import { SkillState } from '@/lib/labels';
import { DEMO_NOW_ISO } from '@/lib/format';
import { canonicalJson } from '@/lib/canonical-json';

export interface RuleClause {
  field?: string;
  op?: string;
  value?: number | string;
  code?: string;
  skill?: string;
  minState?: SkillState;
  minConfidence?: number;
  anyOf?: RuleClause[];
  allOf?: RuleClause[];
  mentorAttestationSkill?: string;
}

export interface PolicyRule {
  ruleId: string;
  version: number;
  label: string;
  approvedBy: string;
  allOf: RuleClause[];
}

export interface EvaluationResult {
  eligible: boolean;
  reasonCodes: string[];
  failedClauses: RuleClause[];
  inputSnapshot: Record<string, unknown>;
  ruleVersion: string;
  counterfactual: string | null;
}

function evaluateClause(clause: RuleClause, student: Student, snapshot: Record<string, unknown>): { pass: boolean; failedClause?: RuleClause } {
  if (clause.field) {
    const value = getFieldValue(student, clause.field);
    const pass = compare(value, clause.op!, clause.value!);
    if (!pass) return { pass: false, failedClause: clause };
    return { pass: true };
  }

  if (clause.skill) {
    const skill = student.skills[clause.skill];
    const minState = clause.minState || SkillState.VERIFIED;
    const minConfidence = clause.minConfidence || 0.7;

    if (!skill) return { pass: false, failedClause: clause };
    if (!stateMeetsMinimum(skill.state, minState)) return { pass: false, failedClause: clause };
    if (skill.state === SkillState.VERIFIED && (skill.confidence ?? 0) < minConfidence) return { pass: false, failedClause: clause };
    if (skill.expiresAt && new Date(skill.expiresAt) < new Date(DEMO_NOW_ISO)) return { pass: false, failedClause: clause };
    return { pass: true };
  }

  if (clause.anyOf) {
    for (const subClause of clause.anyOf) {
      const result = evaluateClause(subClause, student, snapshot);
      if (result.pass) return { pass: true };
    }
    const primaryFailed = clause.anyOf[0];
    return { pass: false, failedClause: primaryFailed ? { ...clause, code: clause.code || primaryFailed.code } : clause };
  }

  if (clause.allOf) {
    for (const subClause of clause.allOf) {
      const result = evaluateClause(subClause, student, snapshot);
      if (!result.pass) return { pass: false, failedClause: result.failedClause || subClause };
    }
    return { pass: true };
  }

  if (clause.mentorAttestationSkill) {
    const skill = student.skills[clause.mentorAttestationSkill];
    if (!skill || skill.state !== SkillState.VERIFIED) return { pass: false, failedClause: clause };
    return { pass: true };
  }

  return { pass: true };
}

function getFieldValue(student: Student, field: string): unknown {
  if (field === 'academics.cgpa') return student.cgpa;
  if (field === 'academics.active_backlogs') return student.activeBacklogs;
  const parts = field.split('.');
  let value: unknown = student;
  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return value;
}

function compare(value: unknown, op: string, target: number | string): boolean {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  const numTarget = typeof target === 'string' ? parseFloat(target) : target;

  switch (op) {
    case '>=': return numValue >= numTarget;
    case '<=': return numValue <= numTarget;
    case '==': return numValue === numTarget;
    case '>': return numValue > numTarget;
    case '<': return numValue < numTarget;
    case '!=': return numValue !== numTarget;
    default: return false;
  }
}

function stateMeetsMinimum(state: SkillState, minState: SkillState): boolean {
  if (state === SkillState.EXPIRED && minState === SkillState.VERIFIED) return false;
  const order = [SkillState.CLAIMED, SkillState.OBSERVED, SkillState.EVIDENCE_LINKED, SkillState.VERIFIED];
  return order.indexOf(state) >= order.indexOf(minState);
}

function buildSnapshot(student: Student, rule: PolicyRule): Record<string, unknown> {
  return {
    academics: {
      cgpa: student.cgpa,
      active_backlogs: student.activeBacklogs,
    },
    skills: Object.fromEntries(
      Object.entries(student.skills)
        .filter(([id]) => rule.allOf.some(clause => clause.skill === id || clause.anyOf?.some(c => c.skill === id) || clause.mentorAttestationSkill === id))
        .map(([id, skill]) => [id, { state: skill.state, confidence: skill.confidence, expiresAt: skill.expiresAt }])
    ),
    ruleVersion: rule.label,
    evaluatedAt: DEMO_NOW_ISO,
  };
}

function generateCounterfactual(student: Student, failedClauses: RuleClause[], rule: PolicyRule): string | null {
  if (failedClauses.length === 0) return null;

  const skillFailures = failedClauses.filter(c => c.skill || c.anyOf?.some(sc => sc.skill));
  if (skillFailures.length === 1) {
    const clause = skillFailures[0];
    if (clause?.skill) {
      const skillName = clause.skill.replace('esco:', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      return `If your ${skillName} skill reaches Verified (min confidence 0.70), you become eligible for ${rule.ruleId} before the deadline.`;
    }
    if (clause?.anyOf) {
      const skillClause = clause.anyOf.find(c => c.skill);
      if (skillClause?.skill) {
        const skillName = skillClause.skill.replace('esco:', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        return `If your ${skillName} skill reaches Verified (min confidence 0.70) or you obtain a mentor attestation, you become eligible for ${rule.ruleId} before the deadline.`;
      }
    }
  }

  const academicFailures = failedClauses.filter(c => c.field);
  if (academicFailures.length > 0) {
    const parts = academicFailures.map(c => {
      if (c.field === 'academics.cgpa') return `CGPA ≥ ${c.value}`;
      if (c.field === 'academics.active_backlogs') return `${c.op === '==' ? 'Zero' : 'Max'} active backlogs${c.value !== undefined ? ` (${c.op} ${c.value})` : ''}`;
      return c.code || 'Academic requirement';
    });
    return `If you meet: ${parts.join(' and ')}, you would pass the academic gate.`;
  }

  return `Meeting all ${failedClauses.length} failed requirement(s) would make you eligible.`;
}

export function evaluatePolicy(rule: PolicyRule, student: Student): EvaluationResult {
  const snapshot = buildSnapshot(student, rule);
  const reasonCodes: string[] = [];
  const failedClauses: RuleClause[] = [];

  for (const clause of rule.allOf) {
    const result = evaluateClause(clause, student, snapshot);
    if (!result.pass && result.failedClause) {
      failedClauses.push(result.failedClause);
      if (result.failedClause.code) {
        reasonCodes.push(result.failedClause.code);
      }
    }
  }

  const eligible = failedClauses.length === 0;
  const counterfactual = eligible ? null : generateCounterfactual(student, failedClauses, rule);

  return {
    eligible,
    reasonCodes,
    failedClauses,
    inputSnapshot: snapshot,
    ruleVersion: rule.label,
    counterfactual,
  };
}

export function evaluatePolicyCanonical(rule: PolicyRule, student: Student): { result: EvaluationResult; canonicalSnapshot: string } {
  const result = evaluatePolicy(rule, student);
  const canonicalSnapshot = canonicalJson(result.inputSnapshot);
  return { result, canonicalSnapshot };
}

export const KESTREL_RULE_V13: PolicyRule = {
  ruleId: 'drv_kestrel_2027_sde',
  version: 4,
  label: 'v1.3',
  approvedBy: 'usr_tpo_01',
  allOf: [
    { field: 'academics.cgpa', op: '>=', value: 7.5, code: 'MIN_CGPA_7_5' },
    { field: 'academics.active_backlogs', op: '==', value: 0, code: 'ZERO_ACTIVE_BACKLOGS' },
    { skill: 'esco:dsa', minState: SkillState.VERIFIED, minConfidence: 0.7, code: 'REQ_DSA_VERIFIED' },
    {
      anyOf: [
        { skill: 'esco:sql', minState: SkillState.VERIFIED, minConfidence: 0.7, code: 'REQ_SQL_VERIFIED' },
        { mentorAttestationSkill: 'esco:database-design', code: 'ALT_DB_MENTOR_VERIFIED' },
      ],
    },
    { skill: 'esco:rest-apis', minState: SkillState.VERIFIED, minConfidence: 0.7, code: 'REQ_REST_VERIFIED' },
    { skill: 'esco:git', minState: SkillState.VERIFIED, minConfidence: 0.7, code: 'REQ_GIT_VERIFIED' },
    { skill: 'esco:docker', minState: SkillState.VERIFIED, minConfidence: 0.7, code: 'REQ_DOCKER_VERIFIED' },
  ],
};