export enum SkillState {
  CLAIMED = 'CLAIMED',
  OBSERVED = 'OBSERVED',
  EVIDENCE_LINKED = 'EVIDENCE_LINKED',
  VERIFIED = 'VERIFIED',
  EXPIRED = 'EXPIRED',
}

export const SkillStateLabel: Record<SkillState, string> = {
  [SkillState.CLAIMED]: 'Claimed',
  [SkillState.OBSERVED]: 'Observed',
  [SkillState.EVIDENCE_LINKED]: 'Evidence-linked',
  [SkillState.VERIFIED]: 'Verified',
  [SkillState.EXPIRED]: 'Expired',
};

export const SkillStateDescription: Record<SkillState, string> = {
  [SkillState.CLAIMED]: 'Student-asserted; zero corroborating artefacts',
  [SkillState.OBSERVED]: 'Indirect signal (keyword in bio, course attendance, "watched" link); insufficient proof',
  [SkillState.EVIDENCE_LINKED]: 'One or more structured artefacts attached with a provenance hash',
  [SkillState.VERIFIED]: 'Passed a verification policy; carries confidence 0.00–1.00 and expires_at',
  [SkillState.EXPIRED]: 'Expired; triggers a refresh prompt; history is never deleted',
};

export const SkillStateColor: Record<SkillState, string> = {
  [SkillState.CLAIMED]: 'var(--color-ink-3)',
  [SkillState.OBSERVED]: 'var(--color-info)',
  [SkillState.EVIDENCE_LINKED]: 'var(--color-pend)',
  [SkillState.VERIFIED]: 'var(--color-ok)',
  [SkillState.EXPIRED]: 'var(--color-ok)',
};

export const SkillStateIcon: Record<SkillState, string> = {
  [SkillState.CLAIMED]: 'circle',
  [SkillState.OBSERVED]: 'eye',
  [SkillState.EVIDENCE_LINKED]: 'file-check',
  [SkillState.VERIFIED]: 'shield-check',
  [SkillState.EXPIRED]: 'clock',
};

export enum ApprovalGateStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  OVERRIDDEN = 'OVERRIDDEN',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
}

export const ApprovalGateLabel: Record<ApprovalGateStatus, string> = {
  [ApprovalGateStatus.DRAFT]: 'Draft',
  [ApprovalGateStatus.PENDING_REVIEW]: 'Pending Review',
  [ApprovalGateStatus.APPROVED]: 'Approved',
  [ApprovalGateStatus.OVERRIDDEN]: 'Overridden',
  [ApprovalGateStatus.REJECTED]: 'Rejected',
  [ApprovalGateStatus.EXECUTED]: 'Executed',
};

export enum GapType {
  ACTUAL_SKILL_GAP = 'ACTUAL_SKILL_GAP',
  EVIDENCE_GAP = 'EVIDENCE_GAP',
  RECENCY_GAP = 'RECENCY_GAP',
}

export const GapTypeLabel: Record<GapType, string> = {
  [GapType.ACTUAL_SKILL_GAP]: 'Actual Skill Gap',
  [GapType.EVIDENCE_GAP]: 'Evidence Gap',
  [GapType.RECENCY_GAP]: 'Recency Gap',
};

export const GapTypeDescription: Record<GapType, string> = {
  [GapType.ACTUAL_SKILL_GAP]: 'Missing / Failed Mock → assign practice set plus proof-producing mini-project',
  [GapType.EVIDENCE_GAP]: 'Claimed / Observed / Evidence-linked → assign Repo-Mutation or Artifact Viva, or request mentor verification',
  [GapType.RECENCY_GAP]: 'Expired → assign Refresh Micro-Task or targeted Mock retake',
};

export enum AppealOutcome {
  UPHOLD = 'UPHOLD',
  CORRECT_SOURCE_DATA = 'CORRECT_SOURCE_DATA',
  GRANT_EXCEPTION = 'GRANT_EXCEPTION',
  REJECT = 'REJECT',
}

export const AppealOutcomeLabel: Record<AppealOutcome, string> = {
  [AppealOutcome.UPHOLD]: 'Uphold',
  [AppealOutcome.CORRECT_SOURCE_DATA]: 'Correct Source Data & Re-Evaluate',
  [AppealOutcome.GRANT_EXCEPTION]: 'Grant Authorized Policy Exception',
  [AppealOutcome.REJECT]: 'Reject with Reason',
};

export enum ConsentScope {
  GITHUB_READ = 'GITHUB_READ',
  RECRUITER_DISCOVERY = 'RECRUITER_DISCOVERY',
  ALUMNI_AGGREGATE = 'ALUMNI_AGGREGATE',
}

export const ConsentScopeLabel: Record<ConsentScope, string> = {
  [ConsentScope.GITHUB_READ]: 'GitHub Read Access',
  [ConsentScope.RECRUITER_DISCOVERY]: 'Recruiter Discovery',
  [ConsentScope.ALUMNI_AGGREGATE]: 'Alumni Aggregate Analytics',
};

export const ReasonCode = {
  MIN_CGPA_7_5: 'MIN_CGPA_7_5',
  ZERO_ACTIVE_BACKLOGS: 'ZERO_ACTIVE_BACKLOGS',
  REQ_DSA_VERIFIED: 'REQ_DSA_VERIFIED',
  REQ_SQL_VERIFIED: 'REQ_SQL_VERIFIED',
  REQ_REST_VERIFIED: 'REQ_REST_VERIFIED',
  REQ_GIT_VERIFIED: 'REQ_GIT_VERIFIED',
  REQ_DOCKER_VERIFIED: 'REQ_DOCKER_VERIFIED',
  ALT_DB_MENTOR_VERIFIED: 'ALT_DB_MENTOR_VERIFIED',
  MATCH_VERIFIED_SQL: 'MATCH_VERIFIED_SQL',
  MATCH_VERIFIED_FASTAPI: 'MATCH_VERIFIED_FASTAPI',
  PASSED_BACKEND_MOCK_82: 'PASSED_BACKEND_MOCK_82',
} as const;

export type ReasonCode = typeof ReasonCode[keyof typeof ReasonCode];

export const EstimateLabel = {
  MEASURED_BASELINE: 'Measured Baseline',
  USER_ASSUMPTIONS: 'User Assumptions',
  BOUNDED_ESTIMATE: 'Bounded Estimate (p25/p50/p75)',
} as const;

export const DISCLAIMER_ESTIMATE = 'Decision-support estimate over deterministic eligibility rules; not a guaranteed placement outcome.';

export const DISCLAIMER_MAPPING = 'Demo mapping, not authoritative';

export const DISCLAIMER_PROTOTYPE = 'Prototype · simulated data';

export const PROTOTYPE_SCOPE = {
  BUILT: 'UI flows: profile, consent, eligibility, appeals, audit ledger, signing and hashing run for real in-browser',
  LIMITED: 'Curated JDs, sandboxed code',
  SIMULATED: 'Email replies, forecasts, accreditation export, sandbox execution, CP-SAT scheduling',
};

export const VERIFICATION_METHOD = {
  REPO_MUTATION: 'REPO_MUTATION',
  ARTIFACT_VIVA: 'ARTIFACT_VIVA',
  MOCK_RUBRIC: 'MOCK_RUBRIC',
  MENTOR_ATTESTATION: 'MENTOR_ATTESTATION',
} as const;

export type VerificationMethod = typeof VERIFICATION_METHOD[keyof typeof VERIFICATION_METHOD];

export const VerificationMethodLabel: Record<VerificationMethod, string> = {
  [VERIFICATION_METHOD.REPO_MUTATION]: 'Repo Mutation',
  [VERIFICATION_METHOD.ARTIFACT_VIVA]: 'Artifact Viva',
  [VERIFICATION_METHOD.MOCK_RUBRIC]: 'Mock Rubric',
  [VERIFICATION_METHOD.MENTOR_ATTESTATION]: 'Mentor Attestation',
};

export const DriveCompany = {
  KESTREL: 'Kestrel Systems',
  NORTHWIND: 'Northwind Labs',
  ORBITLY: 'Orbitly',
  FINCH: 'Finch & Co',
  HELIX: 'Helix Robotics',
  LUMEN: 'Lumen Analytics',
} as const;

export type DriveCompany = typeof DriveCompany[keyof typeof DriveCompany];

export const PersonaType = {
  STUDENT: 'student',
  OFFICER: 'officer',
  RECRUITER: 'recruiter',
} as const;

export type PersonaType = typeof PersonaType[keyof typeof PersonaType];

export const SectionId = {
  STUDENT_PASSPORT: 'passport',
  STUDENT_RESUME: 'resume',
  STUDENT_SKILL_GAP: 'skill-gap',
  STUDENT_LEARNING_PATH: 'learning-path',
  STUDENT_MOCK_DRIVE: 'mock-drive',
  STUDENT_DRIVES_APPEALS: 'drives-appeals',
  STUDENT_PRIVACY_CONSENT: 'privacy-consent',
  OFFICER_COHORT: 'cohort',
  OFFICER_WIND_TUNNEL: 'wind-tunnel',
  OFFICER_POLICY_STUDIO: 'policy-studio',
  OFFICER_APPROVAL_GATE: 'approval-gate',
  OFFICER_DRIVE_CALENDAR: 'drive-calendar',
  OFFICER_DEMAND: 'demand',
  OFFICER_MOCK_SETUP: 'mock-setup',
  OFFICER_GOVERNANCE: 'governance',
  OFFICER_REPORTS: 'reports',
  RECRUITER_CANDIDATES: 'candidates',
  RECRUITER_SHORTLIST: 'shortlist',
  RECRUITER_SCHEDULE_OFFERS: 'schedule-offers',
  RECRUITER_ROLE_INTAKE: 'role-intake',
} as const;