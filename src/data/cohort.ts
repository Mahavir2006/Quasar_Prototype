import { random, randomInt, randomChoice, randomBool, shuffle, resetRng, SEED } from '@/lib/prng';
import { SKILLS, SKILL_IDS, StudentSkill, DEFAULT_SKILL_STATE, Skill } from './skills';
import { SkillState, VerificationMethod, DriveCompany, ReasonCode, ConsentScope } from '@/lib/labels';
import { formatDate, DEMO_NOW, DEMO_NOW_ISO } from '@/lib/format';
import { getAvatarColor } from '@/lib/tokens';

export const TENANT_ID = 'VPPCOE&VA';
export const BATCH = '2027';
export const COHORT_SIZE = 240;

export const DEPARTMENTS = {
  CE: { name: 'Computer Engineering', count: 62, pathway: 'DEGREE' as const },
  IT: { name: 'Information Technology', count: 58, pathway: 'DEGREE' as const },
  EXTC: { name: 'Electronics & Telecom', count: 44, pathway: 'DEGREE' as const },
  MECH: { name: 'Mechanical', count: 36, pathway: 'DEGREE' as const },
  POLY_ELX: { name: 'Electronics (Polytechnic)', count: 16, pathway: 'POLYTECHNIC' as const },
  POLY_CE: { name: 'Computer (Polytechnic)', count: 14, pathway: 'POLYTECHNIC' as const },
  POLY_MECH: { name: 'Mechanical (Polytechnic)', count: 10, pathway: 'POLYTECHNIC' as const },
} as const;

export type DepartmentCode = keyof typeof DEPARTMENTS;
export type Pathway = 'DEGREE' | 'POLYTECHNIC';

export const FIRST_NAMES = [
  'Ananya', 'Priya', 'Rahul', 'Arjun', 'Neha', 'Vikram', 'Sneha', 'Karan', 'Pooja', 'Rohan',
  'Aditi', 'Sahil', 'Kavya', 'Aditya', 'Riya', 'Varun', 'Meera', 'Nikhil', 'Isha', 'Pranav',
  'Tanvi', 'Harsh', 'Divya', 'Raj', 'Shreya', 'Amit', 'Preeti', 'Saurabh', 'Anjali', 'Deepak',
  'Nidhi', 'Manish', 'Sakshi', 'Abhishek', 'Kriti', 'Gaurav', 'Rashmi', 'Vivek', 'Swati', 'Akash',
  'Jyoti', 'Mohit', 'Payal', 'Sumit', 'Richa', 'Nitin', 'Sonali', 'Amit', 'Monica', 'Rahul',
  'Geeta', 'Sanjay', 'Renu', 'Vijay', 'Seema', 'Ajay', 'Sunita', 'Manoj', 'Usha', 'Rakesh',
  'Lakshmi', 'Prakash', 'Sarita', 'Anil', 'Kiran', 'Satish', 'Meena', 'Yogesh', 'Reena', 'Dinesh',
  'Asha', 'Mahesh', 'Lata', 'Rajesh', 'Sita', 'Suresh', 'Radha', 'Ramesh', 'Shanti', 'Kamlesh',
  'Parvati', 'Harish', 'Durga', 'Ganesh', 'Savitri', 'Naresh', 'Gayatri', 'Mukesh', 'Bhavani', 'Rajesh',
  'Amita', 'Sunil', 'Namita', 'Anil', 'Smita', 'Kapil', 'Rita', 'Sachin', 'Maya', 'Rohit',
  'Deepa', 'Nilesh', 'Archana', 'Sameer', 'Vandana', 'Amit', 'Alka', 'Rajiv', 'Naina', 'Pankaj',
];

export const LAST_NAMES = [
  'Kulkarni', 'Deshmukh', 'Patil', 'Sharma', 'Gupta', 'Singh', 'Verma', 'Agarwal', 'Jain', 'Reddy',
  'Rao', 'Iyer', 'Nair', 'Menon', 'Pillai', 'Chopra', 'Malhotra', 'Khanna', 'Kapoor', 'Bhatia',
  'Choudhary', 'Yadav', 'Mishra', 'Tiwari', 'Pandey', 'Dubey', 'Srivastava', 'Saxena', 'Bajpai', 'Trivedi',
  'Chaturvedi', 'Shukla', 'Tripathi', 'Dwivedi', 'Mishra', 'Upadhyay', 'Vajpayee', 'Chakraborty', 'Mukherjee', 'Banerjee',
  'Ghosh', 'Das', 'Dutta', 'Roy', 'Saha', 'Basu', 'Sen', 'Pal', 'Mondal', 'Biswas',
  'Kumar', 'Lal', 'Devi', 'Prasad', 'Kumari', 'Singh', 'Kaur', 'Begum', 'Ali', 'Khan',
  'Ahmed', 'Hussain', 'Sheikh', 'Ansari', 'Qureshi', 'Siddiqui', 'Farooqui', 'Rizvi', 'Zaidi', 'Naqvi',
];

const DEGREE_DEPTS = ['CE', 'IT', 'EXTC', 'MECH'] as DepartmentCode[];
const POLY_DEPTS = ['POLY_ELX', 'POLY_CE', 'POLY_MECH'] as DepartmentCode[];

export interface Student {
  id: string;
  name: string;
  department: DepartmentCode;
  pathway: Pathway;
  cgpa: number;
  activeBacklogs: number;
  gender: 'F' | 'M';
  skills: Record<string, StudentSkill>;
  mockScores: Record<string, number>;
  readiness: Record<string, number>;
  consent: Record<ConsentScope, boolean>;
  evidenceRefs: string[];
  email: string;
  phone: string;
  githubUsername?: string;
  linkedinUrl?: string;
  avatarColor: string;
}

export interface Drive {
  id: string;
  company: DriveCompany;
  role: string;
  requirements: {
    minCgpa: number;
    maxBacklogs: number;
    requiredSkills: string[];
    preferredSkills?: string[];
    branchFilter?: DepartmentCode[];
  };
  deadline: string;
  status: 'upcoming' | 'active' | 'completed';
  eligibleCount: number;
  appliedCount: number;
  shortlistedCount: number;
  offeredCount: number;
}

function generateStudentId(dept: DepartmentCode, index: number): string {
  const prefix = dept.startsWith('POLY') ? 'VP27-P' : 'VP27';
  const deptCode = dept.replace('POLY_', '').substring(0, 2).toUpperCase();
  return `${prefix}-${deptCode}-${String(index).padStart(3, '0')}`;
}

function generateName(gender: 'F' | 'M'): string {
  const firstName = randomChoice(FIRST_NAMES);
  const lastName = randomChoice(LAST_NAMES);
  return `${firstName} ${lastName}`;
}

function generateCgpa(pathway: Pathway): number {
  if (pathway === 'POLYTECHNIC') {
    return Number((6.0 + random() * 3.0).toFixed(2));
  }
  return Number((5.5 + random() * 4.0).toFixed(2));
}

function generateBacklogs(cgpa: number, pathway: Pathway): number {
  if (cgpa >= 8.5) return randomBool(0.05) ? 1 : 0;
  if (cgpa >= 7.5) return randomBool(0.15) ? randomInt(1, 2) : 0;
  if (cgpa >= 7.0) return randomBool(0.3) ? randomInt(1, 3) : 0;
  return randomInt(1, 4);
}

function generateGender(): 'F' | 'M' {
  return random() < 0.4 ? 'F' : 'M';
}

function generateSkillState(skillId: string, cgpa: number, pathway: Pathway, dept: DepartmentCode): StudentSkill {
  const baseProb = cgpa / 10;
  const deptBonus = (dept === 'CE' || dept === 'IT' || dept === 'POLY_CE') ? 0.1 : 0;
  const skillBonus = getSkillRelevance(skillId, dept) * 0.15;
  const prob = Math.min(0.95, baseProb + deptBonus + skillBonus);

  const r = random();
  if (r < 0.15) {
    return { ...DEFAULT_SKILL_STATE, state: SkillState.CLAIMED, confidence: 0.1 };
  }
  if (r < 0.3) {
    return { ...DEFAULT_SKILL_STATE, state: SkillState.OBSERVED, confidence: 0.25, evidenceIds: [`obs-${skillId}-${randomInt(1, 100)}`] };
  }
  if (r < prob) {
    const verified = random() < 0.6;
    if (verified) {
      const confidence = 0.7 + random() * 0.25;
      const daysValid = 180 + randomInt(0, 185);
      const expiryDate = new Date(DEMO_NOW_ISO);
      expiryDate.setDate(expiryDate.getDate() + daysValid);
      return {
        ...DEFAULT_SKILL_STATE,
        state: SkillState.VERIFIED,
        confidence: Number(confidence.toFixed(2)),
        expiresAt: expiryDate.toISOString(),
        evidenceIds: [`evt-${skillId}-${randomInt(1, 1000)}`],
        lastUpdated: formatDate(new Date(DEMO_NOW.getTime() - randomInt(0, 180) * 86400000)),
      };
    }
    return {
      ...DEFAULT_SKILL_STATE,
      state: SkillState.EVIDENCE_LINKED,
      confidence: 0.4 + random() * 0.3,
      evidenceIds: [`evt-${skillId}-${randomInt(1, 1000)}`],
    };
  }
  if (r < prob + 0.1) {
    const confidence = 0.5 + random() * 0.2;
    const daysExpired = randomInt(1, 90);
    const expiryDate = new Date(DEMO_NOW_ISO);
    expiryDate.setDate(expiryDate.getDate() - daysExpired);
    return {
      ...DEFAULT_SKILL_STATE,
      state: SkillState.EXPIRED,
      confidence: Number(confidence.toFixed(2)),
      expiresAt: expiryDate.toISOString(),
      evidenceIds: [`evt-${skillId}-${randomInt(1, 1000)}`],
    };
  }
  return { ...DEFAULT_SKILL_STATE, state: SkillState.OBSERVED, confidence: 0.2 };
}

function getSkillRelevance(skillId: string, dept: DepartmentCode): number {
  const relevanceMap: Record<string, Record<DepartmentCode, number>> = {
    'esco:dsa': { CE: 1, IT: 1, EXTC: 0.7, MECH: 0.5, POLY_ELX: 0.6, POLY_CE: 1, POLY_MECH: 0.5 },
    'esco:sql': { CE: 1, IT: 1, EXTC: 0.6, MECH: 0.4, POLY_ELX: 0.5, POLY_CE: 1, POLY_MECH: 0.4 },
    'esco:rest-apis': { CE: 1, IT: 1, EXTC: 0.5, MECH: 0.3, POLY_ELX: 0.4, POLY_CE: 1, POLY_MECH: 0.3 },
    'esco:git': { CE: 1, IT: 1, EXTC: 0.8, MECH: 0.6, POLY_ELX: 0.7, POLY_CE: 1, POLY_MECH: 0.6 },
    'esco:docker': { CE: 0.8, IT: 0.9, EXTC: 0.5, MECH: 0.3, POLY_ELX: 0.4, POLY_CE: 0.8, POLY_MECH: 0.3 },
    'esco:python': { CE: 0.9, IT: 0.9, EXTC: 0.7, MECH: 0.5, POLY_ELX: 0.6, POLY_CE: 0.9, POLY_MECH: 0.5 },
    'esco:java': { CE: 0.8, IT: 0.8, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.7, POLY_MECH: 0.4 },
    'esco:javascript': { CE: 0.8, IT: 0.9, EXTC: 0.5, MECH: 0.3, POLY_ELX: 0.4, POLY_CE: 0.8, POLY_MECH: 0.3 },
    'esco:typescript': { CE: 0.7, IT: 0.8, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.7, POLY_MECH: 0.3 },
    'esco:react': { CE: 0.7, IT: 0.8, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.7, POLY_MECH: 0.3 },
    'esco:nodejs': { CE: 0.7, IT: 0.8, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.7, POLY_MECH: 0.3 },
    'esco:fastapi': { CE: 0.6, IT: 0.7, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.6, POLY_MECH: 0.3 },
    'esco:postgresql': { CE: 0.8, IT: 0.9, EXTC: 0.5, MECH: 0.3, POLY_ELX: 0.4, POLY_CE: 0.8, POLY_MECH: 0.3 },
    'esco:linux': { CE: 0.9, IT: 0.9, EXTC: 0.7, MECH: 0.5, POLY_ELX: 0.6, POLY_CE: 0.9, POLY_MECH: 0.5 },
    'esco:ci-cd': { CE: 0.7, IT: 0.8, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.7, POLY_MECH: 0.4 },
    'esco:system-design': { CE: 0.6, IT: 0.6, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.5, POLY_MECH: 0.3 },
    'esco:oop': { CE: 1, IT: 1, EXTC: 0.8, MECH: 0.6, POLY_ELX: 0.7, POLY_CE: 1, POLY_MECH: 0.6 },
    'esco:operating-systems': { CE: 0.9, IT: 0.8, EXTC: 0.7, MECH: 0.5, POLY_ELX: 0.6, POLY_CE: 0.8, POLY_MECH: 0.5 },
    'esco:computer-networks': { CE: 0.8, IT: 0.9, EXTC: 1, MECH: 0.5, POLY_ELX: 1, POLY_CE: 0.7, POLY_MECH: 0.5 },
    'esco:testing': { CE: 0.8, IT: 0.8, EXTC: 0.6, MECH: 0.5, POLY_ELX: 0.5, POLY_CE: 0.8, POLY_MECH: 0.5 },
    'esco:cloud-basics': { CE: 0.7, IT: 0.8, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.7, POLY_MECH: 0.4 },
    'esco:kubernetes': { CE: 0.5, IT: 0.6, EXTC: 0.4, MECH: 0.3, POLY_ELX: 0.3, POLY_CE: 0.5, POLY_MECH: 0.3 },
    'esco:pandas': { CE: 0.6, IT: 0.7, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.6, POLY_MECH: 0.4 },
    'esco:statistics': { CE: 0.7, IT: 0.7, EXTC: 0.6, MECH: 0.5, POLY_ELX: 0.5, POLY_CE: 0.6, POLY_MECH: 0.5 },
    'esco:powerbi': { CE: 0.5, IT: 0.6, EXTC: 0.4, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.5, POLY_MECH: 0.4 },
    'esco:machine-learning': { CE: 0.6, IT: 0.6, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.4, POLY_CE: 0.5, POLY_MECH: 0.4 },
    'esco:embedded-c': { CE: 0.4, IT: 0.3, EXTC: 1, MECH: 0.7, POLY_ELX: 1, POLY_CE: 0.3, POLY_MECH: 0.8 },
    'esco:plc-programming': { CE: 0.2, IT: 0.2, EXTC: 0.8, MECH: 0.6, POLY_ELX: 0.9, POLY_CE: 0.2, POLY_MECH: 0.7 },
    'esco:cad-solidworks': { CE: 0.2, IT: 0.2, EXTC: 0.4, MECH: 1, POLY_ELX: 0.3, POLY_CE: 0.2, POLY_MECH: 1 },
    'esco:circuit-design': { CE: 0.3, IT: 0.2, EXTC: 1, MECH: 0.5, POLY_ELX: 1, POLY_CE: 0.2, POLY_MECH: 0.6 },
    'esco:matlab': { CE: 0.4, IT: 0.3, EXTC: 0.9, MECH: 0.7, POLY_ELX: 0.8, POLY_CE: 0.3, POLY_MECH: 0.8 },
    'esco:database-design': { CE: 0.8, IT: 0.9, EXTC: 0.5, MECH: 0.4, POLY_ELX: 0.5, POLY_CE: 0.8, POLY_MECH: 0.4 },
  };
  return relevanceMap[skillId]?.[dept] ?? 0.5;
}

function generateMockScores(skills: Record<string, StudentSkill>): Record<string, number> {
  const topics = ['quantitative', 'logical', 'verbal', 'technical', 'coding'];
  const scores: Record<string, number> = {};
  for (const topic of topics) {
    const baseScore = 40 + random() * 50;
    const skillBonus = Object.values(skills).filter(s => s.state === SkillState.VERIFIED).length * 1.5;
    scores[topic] = Math.min(100, Math.round(baseScore + skillBonus));
  }
  return scores;
}

function generateReadiness(skills: Record<string, StudentSkill>): Record<string, number> {
  const roles = ['Backend Engineer', 'Data Analyst', 'Frontend Developer', 'Full Stack Developer', 'DevOps Engineer', 'SDET', 'Embedded Engineer'];
  const readiness: Record<string, number> = {};
  for (const role of roles) {
    const relevantSkills = getRelevantSkillsForRole(role);
    let totalWeight = 0;
    let weightedSum = 0;
    for (const skillId of relevantSkills) {
      const skill = skills[skillId];
      const weight = 2;
      totalWeight += weight;
      if (skill) {
        switch (skill.state) {
          case SkillState.VERIFIED:
            weightedSum += weight * (0.6 + 0.4 * skill.confidence);
            break;
          case SkillState.EVIDENCE_LINKED:
            weightedSum += weight * 0.45;
            break;
          case SkillState.EXPIRED:
            weightedSum += weight * 0.5;
            break;
          case SkillState.OBSERVED:
            weightedSum += weight * 0.2;
            break;
          case SkillState.CLAIMED:
            weightedSum += weight * 0.1;
            break;
        }
      }
    }
    readiness[role] = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) : 0;
  }
  return readiness;
}

function getRelevantSkillsForRole(role: string): string[] {
  const roleSkills: Record<string, string[]> = {
    'Backend Engineer': ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker', 'esco:python', 'esco:nodejs', 'esco:postgresql', 'esco:linux', 'esco:system-design'],
    'Data Analyst': ['esco:sql', 'esco:python', 'esco:statistics', 'esco:pandas', 'esco:powerbi', 'esco:dsa'],
    'Frontend Developer': ['esco:javascript', 'esco:typescript', 'esco:react', 'esco:git', 'esco:css', 'esco:html'],
    'Full Stack Developer': ['esco:javascript', 'esco:typescript', 'esco:react', 'esco:nodejs', 'esco:sql', 'esco:git', 'esco:docker', 'esco:rest-apis'],
    'DevOps Engineer': ['esco:linux', 'esco:docker', 'esco:kubernetes', 'esco:ci-cd', 'esco:cloud-basics', 'esco:git', 'esco:python'],
    'SDET': ['esco:testing', 'esco:java', 'esco:ci-cd', 'esco:git', 'esco:docker', 'esco:rest-apis'],
    'Embedded Engineer': ['esco:embedded-c', 'esco:circuit-design', 'esco:plc-programming', 'esco:matlab', 'esco:c', 'esco:rtos'],
  };
  return roleSkills[role] || [];
}

function generateConsent(): Record<ConsentScope, boolean> {
  return {
    [ConsentScope.GITHUB_READ]: random() < 0.85,
    [ConsentScope.RECRUITER_DISCOVERY]: random() < 0.75,
    [ConsentScope.ALUMNI_AGGREGATE]: random() < 0.6,
  };
}

function generateEvidenceRefs(skills: Record<string, StudentSkill>): string[] {
  const refs: string[] = [];
  for (const [skillId, skill] of Object.entries(skills)) {
    if (skill.evidenceIds.length > 0) {
      refs.push(...skill.evidenceIds);
    }
  }
  return refs;
}

function generateEmail(name: string, id: string): string {
  const cleanName = name.toLowerCase().replace(/\s+/g, '.');
  return `${cleanName}.${id.slice(-4)}@vppcoe.edu.in`;
}

function generatePhone(): string {
  return `+91-${randomInt(70000, 99999)}-${randomInt(10000, 99999)}`;
}

function generateGithubUsername(name: string): string {
  const cleanName = name.toLowerCase().replace(/\s+/g, '-');
  return `${cleanName}-${randomInt(100, 999)}`;
}

export function generateCohort(): Student[] {
  resetRng();
  const rawStudents: Student[] = [];
  let studentIndex = 1;

  for (const [deptCode, deptInfo] of Object.entries(DEPARTMENTS)) {
    for (let i = 0; i < deptInfo.count; i++) {
      const id = generateStudentId(deptCode as DepartmentCode, studentIndex++);
      const gender: 'F' | 'M' = (studentIndex % 5 === 0 || studentIndex % 5 === 2) ? 'F' : 'M';
      const name = generateName(gender);
      const pathway = deptInfo.pathway;
      const cgpa = generateCgpa(pathway);
      const activeBacklogs = generateBacklogs(cgpa, pathway);

      const skills: Record<string, StudentSkill> = {};
      for (const skillId of SKILL_IDS) {
        skills[skillId] = generateSkillState(skillId, cgpa, pathway, deptCode as DepartmentCode);
      }

      const mockScores = generateMockScores(skills);
      const readiness = generateReadiness(skills);
      const consent = generateConsent();
      const evidenceRefs = generateEvidenceRefs(skills);

      rawStudents.push({
        id,
        name,
        department: deptCode as DepartmentCode,
        pathway,
        cgpa,
        activeBacklogs,
        gender,
        skills,
        mockScores,
        readiness,
        consent,
        evidenceRefs,
        email: generateEmail(name, id),
        phone: generatePhone(),
        githubUsername: consent[ConsentScope.GITHUB_READ] ? generateGithubUsername(name) : undefined,
        linkedinUrl: `https://linkedin.com/in/${name.toLowerCase().replace(/\s+/g, '-')}`,
        avatarColor: getAvatarColor(id),
      });
    }
  }

  // Deterministically calibrate Kestrel S0 fixture cohorts while keeping PRNG order stable
  const kestrelSkills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
  const validExpiry = new Date(DEMO_NOW.getTime() + 240 * 86400000).toISOString();
  const verifiedSkill = (skillId: string, conf = 0.85): StudentSkill => ({
    state: SkillState.VERIFIED,
    confidence: conf,
    expiresAt: validExpiry,
    evidenceIds: [`evt-${skillId}-verified`],
    lastUpdated: DEMO_NOW_ISO,
  });
  const evidenceLinkedSkill = (skillId: string): StudentSkill => ({
    state: SkillState.EVIDENCE_LINKED,
    confidence: 0.55,
    evidenceIds: [`evt-${skillId}-repo`],
    lastUpdated: DEMO_NOW_ISO,
  });

  const setKestrelSkills = (s: Student, missing: string[]) => {
    for (const sk of kestrelSkills) {
      s.skills[sk] = missing.includes(sk) ? evidenceLinkedSkill(sk) : verifiedSkill(sk);
    }
    if (missing.includes('esco:sql')) {
      s.skills['esco:database-design'] = evidenceLinkedSkill('esco:database-design');
    }
  };

  // Pin Ananya (VP27-CE-014) and Priya (first POLY_ELX student)
  const ananya = rawStudents.find(s => s.id === 'VP27-CE-014') ?? rawStudents[0]!;
  ananya.name = 'Ananya Kulkarni';
  ananya.gender = 'F';
  ananya.cgpa = 8.1;
  ananya.activeBacklogs = 0;
  ananya.consent[ConsentScope.GITHUB_READ] = true;
  ananya.consent[ConsentScope.RECRUITER_DISCOVERY] = true;
  ananya.githubUsername = 'ananya-k';
  ananya.skills['esco:dsa'] = verifiedSkill('esco:dsa', 0.8);
  ananya.skills['esco:rest-apis'] = verifiedSkill('esco:rest-apis', 0.8);
  ananya.skills['esco:git'] = verifiedSkill('esco:git', 0.85);
  ananya.skills['esco:docker'] = verifiedSkill('esco:docker', 0.85);
  ananya.skills['esco:sql'] = {
    state: SkillState.EVIDENCE_LINKED,
    confidence: 0.55,
    evidenceIds: ['github:ananya-k/inventory-api'],
    lastUpdated: DEMO_NOW_ISO,
  };
  ananya.skills['esco:python'] = verifiedSkill('esco:python', 0.8);
  ananya.skills['esco:nodejs'] = evidenceLinkedSkill('esco:nodejs');
  ananya.skills['esco:postgresql'] = evidenceLinkedSkill('esco:postgresql');
  ananya.skills['esco:linux'] = { state: SkillState.CLAIMED, confidence: 0.1, evidenceIds: [], lastUpdated: DEMO_NOW_ISO };
  ananya.skills['esco:system-design'] = { state: SkillState.OBSERVED, confidence: 0.2, evidenceIds: ['obs-sd'], lastUpdated: DEMO_NOW_ISO };
  ananya.skills['esco:ci-cd'] = { state: SkillState.OBSERVED, confidence: 0.2, evidenceIds: ['obs-cicd'], lastUpdated: DEMO_NOW_ISO };
  ananya.skills['esco:fastapi'] = { state: SkillState.OBSERVED, confidence: 0.2, evidenceIds: ['obs-fastapi'], lastUpdated: DEMO_NOW_ISO };

  const priya = rawStudents.find(s => s.pathway === 'POLYTECHNIC')!;
  priya.name = 'Priya Deshmukh';
  priya.gender = 'F';
  priya.cgpa = 8.2;
  priya.activeBacklogs = 0;
  priya.consent[ConsentScope.RECRUITER_DISCOVERY] = true;
  setKestrelSkills(priya, ['esco:sql']);

  const degreePool = shuffle(rawStudents.filter(s => s.pathway === 'DEGREE' && s.id !== ananya.id));
  const polyPool = shuffle(rawStudents.filter(s => s.pathway === 'POLYTECHNIC' && s.id !== priya.id));

  // Degree (200 total, 199 remaining after Ananya):
  // 96 eligible, 32 SQL-only (31 + Ananya), 27 Docker/Git (21 Docker, 4 Git, 2 Docker+Git), 7 SQL+Docker, 38 academic-blocked
  // Poly (40 total, 39 remaining after Priya):
  // 16 eligible, 9 SQL-only (8 + Priya), 2 Docker-only, 1 SQL+Docker, 12 academic-blocked
  const assignAcademicPass = (s: Student, cgpa: number) => {
    s.cgpa = cgpa;
    s.activeBacklogs = 0;
  };

  let di = 0;
  for (let k = 0; k < 96; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, k === 0 ? 7.5 : Number((7.55 + (k % 20) * 0.1).toFixed(2)));
    setKestrelSkills(s, []);
  }
  for (let k = 0; k < 31; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, Number((7.6 + (k % 15) * 0.1).toFixed(2)));
    setKestrelSkills(s, ['esco:sql']);
  }
  for (let k = 0; k < 21; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, Number((7.6 + (k % 15) * 0.1).toFixed(2)));
    setKestrelSkills(s, ['esco:docker']);
  }
  for (let k = 0; k < 4; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, Number((7.7 + k * 0.15).toFixed(2)));
    setKestrelSkills(s, ['esco:git']);
  }
  for (let k = 0; k < 2; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, 7.85);
    setKestrelSkills(s, ['esco:docker', 'esco:git']);
  }
  for (let k = 0; k < 7; k++, di++) {
    const s = degreePool[di]!;
    assignAcademicPass(s, 7.75);
    setKestrelSkills(s, ['esco:sql', 'esco:docker']);
  }

  let pi = 0;
  for (let k = 0; k < 16; k++, pi++) {
    const s = polyPool[pi]!;
    assignAcademicPass(s, Number((7.55 + (k % 12) * 0.1).toFixed(2)));
    setKestrelSkills(s, []);
  }
  for (let k = 0; k < 8; k++, pi++) {
    const s = polyPool[pi]!;
    assignAcademicPass(s, Number((7.6 + k * 0.12).toFixed(2)));
    setKestrelSkills(s, ['esco:sql']);
  }
  for (let k = 0; k < 2; k++, pi++) {
    const s = polyPool[pi]!;
    assignAcademicPass(s, 7.7);
    setKestrelSkills(s, ['esco:docker']);
  }
  for (let k = 0; k < 1; k++, pi++) {
    const s = polyPool[pi]!;
    assignAcademicPass(s, 7.65);
    setKestrelSkills(s, ['esco:sql', 'esco:docker']);
  }

  // Academic-blocked pool (38 Degree + 12 Poly = 50 total):
  // - 20 with CGPA < 7.00
  // - 14 with CGPA 7.00-7.49 & 0 backlogs (6 with all 5 verified)
  // - 16 with CGPA >= 7.50 & >= 1 backlog (11 with 1 backlog, 5 of those 11 with all 5 verified)
  const academicBlockedPool = [...degreePool.slice(di), ...polyPool.slice(pi)];
  for (let k = 0; k < academicBlockedPool.length; k++) {
    const s = academicBlockedPool[k]!;
    if (k < 20) {
      s.cgpa = Number((5.8 + (k % 10) * 0.1).toFixed(2));
      s.activeBacklogs = k % 2;
      setKestrelSkills(s, ['esco:dsa', 'esco:sql']);
    } else if (k < 34) {
      const idx = k - 20;
      s.cgpa = idx === 0 ? 7.49 : Number((7.05 + idx * 0.03).toFixed(2));
      s.activeBacklogs = 0;
      setKestrelSkills(s, idx < 6 ? [] : ['esco:dsa', 'esco:sql']);
    } else {
      const idx = k - 34;
      s.cgpa = Number((7.6 + (idx % 10) * 0.1).toFixed(2));
      s.activeBacklogs = idx < 11 ? 1 : 2;
      setKestrelSkills(s, idx < 5 ? [] : ['esco:dsa', 'esco:sql']);
    }
  }

  // Order COHORT deterministically so slice-based fairness checks and department parity align
  const shuffled = shuffle(rawStudents);

  // Ensure {sql, docker, git}-blocked students in COHORT order satisfy Plan A, B, C, and B' fairness ratios simultaneously:
  // - 0..34 (35): 14 Deg SQL-only + 6 Poly SQL-only + 14 Deg Docker/Git + 1 Poly Docker/Git = 28 Deg + 7 Poly (Plan B' IR ~ 0.93)
  // - 35..57 (23): 16 Deg SQL-only + 2 Poly SQL-only + 5 Deg Docker/Git = 21 Deg + 2 Poly (cumulative 0..57 = 49 Deg + 9 Poly -> Plan C IR ~ 0.86)
  // - SQL-only in 0..57 = 30 Deg + 8 Poly (Plan A IR ~ 0.95)
  // - Docker/Git in 58..77 puts 1 Poly first then 8 Deg so first 27 = 25 Deg + 2 Poly (Plan B IR ~ 0.74)
  const sdgBlocked = shuffled
    .map((s, idx) => ({ s, idx }))
    .filter(({ s }) => {
      if (s.cgpa < 7.5 || s.activeBacklogs > 0) return false;
      const missing = kestrelSkills.filter(sk => s.skills[sk]?.state !== SkillState.VERIFIED);
      return missing.length > 0 && missing.every(m => ['esco:sql', 'esco:docker', 'esco:git'].includes(m));
    });

  const isSqlOnly = (s: Student) =>
    s.skills['esco:sql']?.state !== SkillState.VERIFIED &&
    s.skills['esco:docker']?.state === SkillState.VERIFIED &&
    s.skills['esco:git']?.state === SkillState.VERIFIED;
  const isDgOnly = (s: Student) =>
    s.skills['esco:sql']?.state === SkillState.VERIFIED &&
    (s.skills['esco:docker']?.state !== SkillState.VERIFIED || s.skills['esco:git']?.state !== SkillState.VERIFIED);

  const sqlDeg = sdgBlocked.filter(x => x.s.pathway === 'DEGREE' && isSqlOnly(x.s)).map(x => x.s);
  const sqlPoly = sdgBlocked.filter(x => x.s.pathway === 'POLYTECHNIC' && isSqlOnly(x.s)).map(x => x.s);
  const dgDeg = sdgBlocked.filter(x => x.s.pathway === 'DEGREE' && isDgOnly(x.s)).map(x => x.s);
  const dgPoly = sdgBlocked.filter(x => x.s.pathway === 'POLYTECHNIC' && isDgOnly(x.s)).map(x => x.s);
  const multiOther = sdgBlocked.filter(x => !isSqlOnly(x.s) && !isDgOnly(x.s)).map(x => x.s);

  if (sqlDeg.length === 32 && sqlPoly.length === 9 && dgDeg.length === 27 && dgPoly.length === 2 && multiOther.length === 8) {
    const ordered: Student[] = [
      ...sqlDeg.slice(0, 14),
      ...sqlPoly.slice(0, 6),
      ...dgDeg.slice(0, 14),
      ...dgPoly.slice(0, 1),
      ...sqlDeg.slice(14, 30),
      ...sqlPoly.slice(6, 8),
      ...dgDeg.slice(14, 19),
      ...dgPoly.slice(1, 2),
      ...dgDeg.slice(19),
      ...sqlDeg.slice(30),
      ...sqlPoly.slice(8),
      ...multiOther,
    ];
    sdgBlocked.forEach((slot, pos) => {
      shuffled[slot.idx] = ordered[pos]!;
    });
  }

  // Ensure every department in DEGREE has balanced eligible ratio (~48%) to pass 4/5ths department fairness
  const degStudents = shuffled.filter(s => s.pathway === 'DEGREE');
  const degByDept: Record<string, Student[]> = { CE: [], IT: [], EXTC: [], MECH: [] };
  for (const s of degStudents) degByDept[s.department]?.push(s);
  // Swap eligibility flags? No, swap department codes among non-Ananya degree students?
  // Wait: department counts are CE=62, IT=58, EXTC=44, MECH=36.
  // Better: swap skills+academics between departments if needed, or even simpler: redistribute department labels preserving exact counts (62, 58, 44, 36) across eligible/blocked!
  const targetEligibleByDept: Record<string, number> = { CE: 30, IT: 28, EXTC: 21, MECH: 17 }; // sum = 96, all ~48%
  const eligibleDeg = degStudents.filter(s => s.id !== ananya.id && s.cgpa >= 7.5 && s.activeBacklogs === 0 && kestrelSkills.every(sk => s.skills[sk]?.state === SkillState.VERIFIED));
  const nonEligibleDeg = degStudents.filter(s => s.id !== ananya.id && !(s.cgpa >= 7.5 && s.activeBacklogs === 0 && kestrelSkills.every(sk => s.skills[sk]?.state === SkillState.VERIFIED)));
  const deptQueueEligible: DepartmentCode[] = [];
  const deptQueueNonEligible: DepartmentCode[] = [];
  for (const [dept, count] of Object.entries(DEPARTMENTS)) {
    if (count.pathway !== 'DEGREE') continue;
    const eligTarget = targetEligibleByDept[dept]!;
    const nonEligTarget = count.count - eligTarget - (dept === 'CE' ? 1 : 0); // Ananya is CE non-eligible
    for (let i = 0; i < eligTarget; i++) deptQueueEligible.push(dept as DepartmentCode);
    for (let i = 0; i < nonEligTarget; i++) deptQueueNonEligible.push(dept as DepartmentCode);
  }
  eligibleDeg.forEach((s, i) => { if (deptQueueEligible[i]) s.department = deptQueueEligible[i]!; });
  nonEligibleDeg.forEach((s, i) => { if (deptQueueNonEligible[i]) s.department = deptQueueNonEligible[i]!; });

  // Ensure the 91 of 112 eligible have RECRUITER_DISCOVERY
  let eligibleDiscoveryCount = 0;
  for (const s of shuffled) {
    if (s.cgpa >= 7.5 && s.activeBacklogs === 0 && kestrelSkills.every(sk => s.skills[sk]?.state === SkillState.VERIFIED)) {
      s.consent[ConsentScope.RECRUITER_DISCOVERY] = eligibleDiscoveryCount < 91;
      eligibleDiscoveryCount++;
    }
  }
  return shuffled;
}

export function getStudentById(students: Student[], id: string): Student | undefined {
  return students.find(s => s.id === id);
}

export function getStudentsByDepartment(students: Student[], dept: DepartmentCode): Student[] {
  return students.filter(s => s.department === dept);
}

export function getStudentsByPathway(students: Student[], pathway: Pathway): Student[] {
  return students.filter(s => s.pathway === pathway);
}

export function getEligibleStudents(students: Student[], drive: Drive): Student[] {
  return students.filter(s => {
    if (s.cgpa < drive.requirements.minCgpa) return false;
    if (s.activeBacklogs > drive.requirements.maxBacklogs) return false;
    if (drive.requirements.branchFilter && !drive.requirements.branchFilter.includes(s.department)) return false;
    for (const skillId of drive.requirements.requiredSkills) {
      const skill = s.skills[skillId];
      if (!skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7) return false;
      if (skill.expiresAt && new Date(skill.expiresAt) < new Date(DEMO_NOW_ISO)) return false;
    }
    return true;
  });
}

export const DRIVES: Drive[] = [
  {
    id: 'drv_kestrel_2027_sde',
    company: DriveCompany.KESTREL,
    role: 'SDE Trainee',
    requirements: {
      minCgpa: 7.5,
      maxBacklogs: 0,
      requiredSkills: ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'],
    },
    deadline: '2026-12-15T23:59:00+05:30',
    status: 'active',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
  {
    id: 'drv_northwind_2027_da',
    company: DriveCompany.NORTHWIND,
    role: 'Data Analyst',
    requirements: {
      minCgpa: 7.0,
      maxBacklogs: 1,
      requiredSkills: ['esco:sql', 'esco:python', 'esco:statistics'],
    },
    deadline: '2026-12-20T23:59:00+05:30',
    status: 'upcoming',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
  {
    id: 'drv_orbitly_2027_be',
    company: DriveCompany.ORBITLY,
    role: 'Backend Engineer',
    requirements: {
      minCgpa: 7.0,
      maxBacklogs: 1,
      requiredSkills: ['esco:python', 'esco:fastapi', 'esco:sql', 'esco:rest-apis', 'esco:git'],
    },
    deadline: '2026-12-18T23:59:00+05:30',
    status: 'upcoming',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
  {
    id: 'drv_finch_2027_sdet',
    company: DriveCompany.FINCH,
    role: 'SDET (FinTech)',
    requirements: {
      minCgpa: 7.0,
      maxBacklogs: 1,
      requiredSkills: ['esco:testing', 'esco:java', 'esco:ci-cd'],
    },
    deadline: '2026-12-22T23:59:00+05:30',
    status: 'upcoming',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
  {
    id: 'drv_helix_2027_ec',
    company: DriveCompany.HELIX,
    role: 'Embedded & Controls',
    requirements: {
      minCgpa: 6.5,
      maxBacklogs: 1,
      requiredSkills: ['esco:embedded-c', 'esco:circuit-design'],
      branchFilter: ['EXTC', 'MECH', 'POLY_ELX', 'POLY_MECH'],
    },
    deadline: '2026-12-25T23:59:00+05:30',
    status: 'upcoming',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
  {
    id: 'drv_lumen_2027_ae',
    company: DriveCompany.LUMEN,
    role: 'Analytics Engineer',
    requirements: {
      minCgpa: 7.5,
      maxBacklogs: 1,
      requiredSkills: ['esco:sql', 'esco:python', 'esco:pandas', 'esco:powerbi'],
    },
    deadline: '2026-12-28T23:59:00+05:30',
    status: 'upcoming',
    eligibleCount: 0,
    appliedCount: 0,
    shortlistedCount: 0,
    offeredCount: 0,
  },
];

export function computeDriveEligibility(students: Student[]): Drive[] {
  return DRIVES.map(drive => ({
    ...drive,
    eligibleCount: getEligibleStudents(students, drive).length,
  }));
}

export const POLICY_VERSIONS = [
  {
    version: 1,
    label: 'v1.0',
    ruleId: 'drv_kestrel_2027_sde',
    approvedBy: 'usr_tpo_01',
    allOf: [
      { field: 'academics.cgpa', op: '>=', value: 7.0, code: 'MIN_CGPA_7_0' },
      { field: 'academics.active_backlogs', op: '<=', value: 1, code: 'MAX_BACKLOGS_1' },
      { skill: 'esco:dsa', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DSA_VERIFIED' },
      { skill: 'esco:sql', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_SQL_VERIFIED' },
      { skill: 'esco:rest-apis', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_REST_VERIFIED' },
      { skill: 'esco:git', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_GIT_VERIFIED' },
    ],
    eligibleCount: 0,
  },
  {
    version: 2,
    label: 'v1.1',
    ruleId: 'drv_kestrel_2027_sde',
    approvedBy: 'usr_tpo_01',
    allOf: [
      { field: 'academics.cgpa', op: '>=', value: 7.0, code: 'MIN_CGPA_7_0' },
      { field: 'academics.active_backlogs', op: '<=', value: 1, code: 'MAX_BACKLOGS_1' },
      { skill: 'esco:dsa', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DSA_VERIFIED' },
      { skill: 'esco:sql', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_SQL_VERIFIED' },
      { skill: 'esco:rest-apis', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_REST_VERIFIED' },
      { skill: 'esco:git', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_GIT_VERIFIED' },
      { skill: 'esco:docker', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DOCKER_VERIFIED' },
    ],
    eligibleCount: 0,
  },
  {
    version: 3,
    label: 'v1.2',
    ruleId: 'drv_kestrel_2027_sde',
    approvedBy: 'usr_tpo_01',
    allOf: [
      { field: 'academics.cgpa', op: '>=', value: 7.5, code: 'MIN_CGPA_7_5' },
      { field: 'academics.active_backlogs', op: '<=', value: 1, code: 'MAX_BACKLOGS_1' },
      { skill: 'esco:dsa', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DSA_VERIFIED' },
      { skill: 'esco:sql', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_SQL_VERIFIED' },
      { skill: 'esco:rest-apis', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_REST_VERIFIED' },
      { skill: 'esco:git', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_GIT_VERIFIED' },
      { skill: 'esco:docker', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DOCKER_VERIFIED' },
    ],
    eligibleCount: 0,
  },
  {
    version: 4,
    label: 'v1.3',
    ruleId: 'drv_kestrel_2027_sde',
    approvedBy: 'usr_tpo_01',
    allOf: [
      { field: 'academics.cgpa', op: '>=', value: 7.5, code: 'MIN_CGPA_7_5' },
      { field: 'academics.active_backlogs', op: '==', value: 0, code: 'ZERO_ACTIVE_BACKLOGS' },
      { skill: 'esco:dsa', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DSA_VERIFIED' },
      {
        anyOf: [
          { skill: 'esco:sql', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_SQL_VERIFIED' },
          { mentorAttestationSkill: 'esco:database-design', code: 'ALT_DB_MENTOR_VERIFIED' },
        ],
      },
      { skill: 'esco:rest-apis', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_REST_VERIFIED' },
      { skill: 'esco:git', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_GIT_VERIFIED' },
      { skill: 'esco:docker', minState: 'VERIFIED', minConfidence: 0.7, code: 'REQ_DOCKER_VERIFIED' },
    ],
    eligibleCount: 112,
  },
];

export const SNAPSHOT_S0 = {
  id: 'snap_s0',
  label: 'S0',
  ruleVersion: 4,
  ruleLabel: 'v1.3',
  timestamp: '2026-12-01T00:00:00+05:30',
  cohortSize: 240,
  eligibleCount: 112,
  degreeEligible: 96,
  polyEligible: 16,
  academicBlocked: 50,
  skillBlocked: 78,
  cutSet: {
    'esco:sql': 41,
    'esco:docker': 23,
    'esco:git': 4,
    'esco:rest-apis': 0,
    'esco:dsa': 0,
  },
};

export const PLANS = [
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

export const FAIRNESS_SCENARIOS = [
  { scenario: 'Baseline', degreeSR: 0.48, polySR: 0.40, pathwayIR: 0.83, pass: true },
  { scenario: 'Plan A', degreeSR: 0.63, polySR: 0.60, pathwayIR: 0.95, pass: true },
  { scenario: 'Plan B', degreeSR: 0.605, polySR: 0.45, pathwayIR: 0.74, pass: false },
  { scenario: 'Plan C', degreeSR: 0.725, polySR: 0.625, pathwayIR: 0.86, pass: true },
  { scenario: "Plan B′", degreeSR: 0.605, polySR: 0.65, pathwayIR: 0.93, pass: true },
];

export const AUDIT_LEDGER_EVENTS = 48;

export const COHORT: Student[] = generateCohort();

export function getDefaultStudent(): Student {
  return COHORT.find(s => s.id === 'VP27-CE-014') ?? COHORT[0]!;
}

export function getAlternateStudent(): Student {
  return COHORT.find(s => s.id.startsWith('VP27-P') && s.skills['esco:sql']?.state === SkillState.EVIDENCE_LINKED) ?? COHORT.find(s => s.pathway === 'POLYTECHNIC') ?? COHORT[0]!;
}