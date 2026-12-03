import { sha256 } from '@noble/hashes/sha256';
import { canonicalJson } from '@/lib/canonical-json';
import { DEMO_NOW_ISO } from '@/lib/format';

export interface LedgerEvent {
  index: number;
  tenantId: string;
  actorId: string;
  action: string;
  payload: Record<string, unknown>;
  createdAt: string;
  hash: string;
  previousHash: string;
}

export interface LedgerVerificationResult {
  valid: boolean;
  firstInvalidIndex: number | null;
  verifiedCount: number;
  totalCount: number;
  tamperedIndex?: number;
}

const GENESIS_HASH = '0'.repeat(64);

export function computeHash(
  previousHash: string,
  tenantId: string,
  actorId: string,
  action: string,
  payload: Record<string, unknown>,
  createdAt: string
): string {
  const data = previousHash + tenantId + actorId + action + canonicalJson(payload) + createdAt;
  const encoder = new TextEncoder();
  const hash = sha256(encoder.encode(data));
  return Array.from(hash, b => b.toString(16).padStart(2, '0')).join('');
}

export function createLedgerEvent(
  index: number,
  previousHash: string,
  tenantId: string,
  actorId: string,
  action: string,
  payload: Record<string, unknown>,
  createdAt: string = DEMO_NOW_ISO
): LedgerEvent {
  const hash = computeHash(previousHash, tenantId, actorId, action, payload, createdAt);
  return {
    index,
    tenantId,
    actorId,
    action,
    payload,
    createdAt,
    hash,
    previousHash,
  };
}

export function generateInitialLedger(): LedgerEvent[] {
  const events: LedgerEvent[] = [];
  let previousHash = GENESIS_HASH;

  const eventTemplates = [
    { actor: 'usr_tpo_01', action: 'POLICY_PUBLISHED', payload: { ruleId: 'drv_kestrel_2027_sde', version: 4, label: 'v1.3' } },
    { actor: 'usr_tpo_01', action: 'COHORT_SNAPSHOT', payload: { snapshotId: 'snap_s0', cohortSize: 240, eligibleCount: 112 } },
    { actor: 'usr_student_014', action: 'SKILL_VERIFIED', payload: { skillId: 'esco:sql', method: 'REPO_MUTATION', confidence: 0.86 } },
    { actor: 'usr_student_014', action: 'DRIVE_ELIGIBILITY_CHANGED', payload: { driveId: 'drv_kestrel_2027_sde', eligible: true } },
    { actor: 'usr_tpo_01', action: 'PLAN_APPROVED', payload: { planId: 'plan_c', ruleVersion: 'v1.3', fairnessPass: true } },
    { actor: 'usr_tpo_01', action: 'APPROVAL_GATE_EXECUTED', payload: { proposalId: 'prop_001', decision: 'APPROVED' } },
    { actor: 'usr_recruiter_001', action: 'CANDIDATE_VIEWED', payload: { studentId: 'VP27-CE-014', driveId: 'drv_kestrel_2027_sde' } },
    { actor: 'usr_student_014', action: 'CONSENT_REVOKED', payload: { scope: 'GITHUB_READ', cascade: true } },
    { actor: 'usr_tpo_01', action: 'RLS_LEAK_PROBE', payload: { targetTenant: 'TENANT_B', result: '0 rows / 403 Forbidden' } },
    { actor: 'system', action: 'CREDENTIAL_ISSUED', payload: { credentialId: 'cred_001', subject: 'VP27-CE-014', type: 'OpenBadgeCredential' } },
  ];

  for (let i = 0; i < eventTemplates.length; i++) {
    const template = eventTemplates[i];
    if (!template) continue;
    const event = createLedgerEvent(
      i + 1,
      previousHash,
      'VPPCOE&VA',
      template.actor,
      template.action,
      template.payload,
      DEMO_NOW_ISO
    );
    events.push(event);
    previousHash = event.hash;
  }

  for (let i = events.length; i < 48; i++) {
    const event = createLedgerEvent(
      i + 1,
      previousHash,
      'VPPCOE&VA',
      i % 2 === 0 ? 'usr_tpo_01' : 'usr_student_' + String(i % 200).padStart(3, '0'),
      i % 3 === 0 ? 'SKILL_VERIFIED' : i % 3 === 1 ? 'CONSENT_GRANTED' : 'DRIVE_APPLIED',
      { eventIndex: i, data: `Event ${i + 1}` },
      DEMO_NOW_ISO
    );
    events.push(event);
    previousHash = event.hash;
  }

  return events;
}

export function verifyChain(events: LedgerEvent[]): LedgerVerificationResult {
  let previousHash = GENESIS_HASH;
  let verifiedCount = 0;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (!event) continue;
    const expectedHash = computeHash(
      previousHash,
      event.tenantId,
      event.actorId,
      event.action,
      event.payload,
      event.createdAt
    );

    if (event.hash !== expectedHash || event.previousHash !== previousHash) {
      return {
        valid: false,
        firstInvalidIndex: i,
        verifiedCount,
        totalCount: events.length,
        tamperedIndex: i,
      };
    }

    verifiedCount++;
    previousHash = event.hash;
  }

  return {
    valid: true,
    firstInvalidIndex: null,
    verifiedCount,
    totalCount: events.length,
  };
}

export function tamperEvent(events: LedgerEvent[], index: number, newPayload: Record<string, unknown>): LedgerEvent[] {
  const newEvents = [...events];
  const existing = newEvents[index];
  if (index >= 0 && index < newEvents.length && existing) {
    newEvents[index] = {
      ...existing,
      payload: newPayload,
    };
  }
  return newEvents;
}

export function formatHash(hash: string): string {
  if (hash.length <= 24) return hash;
  return `${hash.slice(0, 12)}…${hash.slice(-12)}`;
}

export function getEventColor(index: number, verification: LedgerVerificationResult, tamperedIndex?: number): string {
  if (verification.valid) return 'var(--color-ok)';
  if (tamperedIndex !== undefined && index === tamperedIndex) return 'var(--color-block)';
  if (index < (verification.firstInvalidIndex ?? Infinity)) return 'var(--color-ok)';
  if (index === verification.firstInvalidIndex) return 'var(--color-block)';
  return 'var(--color-ink-3)';
}