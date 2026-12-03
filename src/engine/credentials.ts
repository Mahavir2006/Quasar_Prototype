import { ed25519 } from '@noble/curves/ed25519';
import { sha256 } from '@noble/hashes/sha256';
import { canonicalJson } from '@/lib/canonical-json';
import { Student } from '@/data/cohort';
import { SkillState } from '@/lib/labels';
import { DEMO_NOW_ISO } from '@/lib/format';

export interface VerifiableCredential {
  '@context': string[];
  id: string;
  type: string[];
  issuer: string;
  issuanceDate: string;
  expirationDate: string;
  credentialSubject: {
    id: string;
    name: string;
    verifiedSkills: Array<{
      skillId: string;
      skillLabel: string;
      confidence: number;
      verifiedAt: string;
      expiresAt: string;
      method: string;
    }>;
  };
  proof?: DataIntegrityProof;
}

export interface DataIntegrityProof {
  type: string;
  cryptosuite: string;
  verificationMethod: string;
  created: string;
  proofPurpose: string;
  proofValue: string;
}

const DEMO_PRIVATE_KEY = new Uint8Array(32).fill(0x42);
const DEMO_PUBLIC_KEY = ed25519.getPublicKey(DEMO_PRIVATE_KEY);
const DEMO_DID = 'did:web:vppcoe.axiom.demo';
const DEMO_KEY_ID = `${DEMO_DID}#key-1`;

export function buildCredential(student: Student): VerifiableCredential {
  const verifiedSkills = Object.entries(student.skills)
    .filter(([, skill]) => skill.state === SkillState.VERIFIED && (!skill.expiresAt || new Date(skill.expiresAt) > new Date(DEMO_NOW_ISO)))
    .map(([skillId, skill]) => ({
      skillId,
      skillLabel: skillId.replace('esco:', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      confidence: skill.confidence ?? 0,
      verifiedAt: skill.lastUpdated,
      expiresAt: skill.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      method: 'REPO_MUTATION',
    }));

  const credential: VerifiableCredential = {
    '@context': [
      'https://www.w3.org/ns/credentials/v2',
      'https://purl.imsglobal.org/spec/ob/v3p0/context.json',
    ],
    id: `urn:uuid:${crypto.randomUUID()}`,
    type: ['VerifiableCredential', 'OpenBadgeCredential'],
    issuer: DEMO_DID,
    issuanceDate: DEMO_NOW_ISO,
    expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    credentialSubject: {
      id: student.id,
      name: student.name,
      verifiedSkills,
    },
  };

  return credential;
}

export function signCredential(credential: VerifiableCredential): VerifiableCredential {
  const unsignedCredential = { ...credential };
  delete unsignedCredential.proof;

  const canonical = canonicalJson(unsignedCredential);
  const encoder = new TextEncoder();
  const data = encoder.encode(canonical);
  const signature = ed25519.sign(data, DEMO_PRIVATE_KEY);

  const proof: DataIntegrityProof = {
    type: 'DataIntegrityProof',
    cryptosuite: 'eddsa-jcs-2022',
    verificationMethod: DEMO_KEY_ID,
    created: DEMO_NOW_ISO,
    proofPurpose: 'assertionMethod',
    proofValue: Array.from(signature, b => b.toString(16).padStart(2, '0')).join(''),
  };

  return {
    ...credential,
    proof,
  };
}

export function verifyCredential(credential: VerifiableCredential): boolean {
  if (!credential.proof) return false;

  const { proof, ...unsignedCredential } = credential;
  const canonical = canonicalJson(unsignedCredential);
  const encoder = new TextEncoder();
  const data = encoder.encode(canonical);
  const signature = new Uint8Array(proof.proofValue.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

  try {
    return ed25519.verify(signature, data, DEMO_PUBLIC_KEY);
  } catch {
    return false;
  }
}

export function tamperCredential(credential: VerifiableCredential): VerifiableCredential {
  const tampered = { ...credential };
  tampered.credentialSubject = {
    ...tampered.credentialSubject,
    name: tampered.credentialSubject.name + ' (TAMPERED)',
  };
  return tampered;
}

export function getVerificationUrl(credentialId: string): string {
  return `https://vppcoe.axiom.demo/verify/${credentialId}`;
}

export function generateQRCodeData(url: string): string {
  return url;
}

export const CREDENTIAL_DISCLAIMER = 'Prototype credential · DEMO KEY · Simplified canonicalisation (not production JCS)';