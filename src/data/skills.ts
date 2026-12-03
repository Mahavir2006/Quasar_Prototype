import { SkillState } from '@/lib/labels';

export interface Skill {
  id: string;
  label: string;
  family: string;
  escoSlug: string;
  onetSoc: string;
  nsqfLevel: number;
  description: string;
}

export const SKILLS: Skill[] = [
  {
    id: 'esco:dsa',
    label: 'Data Structures & Algorithms',
    family: 'Computer Science Fundamentals',
    escoSlug: 'esco:dsa',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 6,
    description: 'Core algorithmic thinking, complexity analysis, and data structure implementation',
  },
  {
    id: 'esco:sql',
    label: 'SQL & Relational Databases',
    family: 'Data & Backend',
    escoSlug: 'esco:sql',
    onetSoc: 'onet:15-1242.00',
    nsqfLevel: 5,
    description: 'Query writing, schema design, indexing, transactions, and performance tuning',
  },
  {
    id: 'esco:rest-apis',
    label: 'REST APIs',
    family: 'Backend Development',
    escoSlug: 'esco:rest-apis',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Design, implementation, and consumption of RESTful services',
  },
  {
    id: 'esco:git',
    label: 'Git & Version Control',
    family: 'Developer Tools',
    escoSlug: 'esco:git',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 4,
    description: 'Branching strategies, rebasing, conflict resolution, and collaborative workflows',
  },
  {
    id: 'esco:docker',
    label: 'Docker & Containerization',
    family: 'DevOps & Infrastructure',
    escoSlug: 'esco:docker',
    onetSoc: 'onet:15-1244.00',
    nsqfLevel: 5,
    description: 'Container creation, multi-stage builds, docker-compose, and orchestration basics',
  },
  {
    id: 'esco:python',
    label: 'Python Programming',
    family: 'Programming Languages',
    escoSlug: 'esco:python',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Core Python, standard library, async patterns, and ecosystem libraries',
  },
  {
    id: 'esco:java',
    label: 'Java Programming',
    family: 'Programming Languages',
    escoSlug: 'esco:java',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Core Java, JVM internals, concurrency, and Spring ecosystem',
  },
  {
    id: 'esco:javascript',
    label: 'JavaScript',
    family: 'Programming Languages',
    escoSlug: 'esco:javascript',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Modern ES6+, async patterns, module systems, and runtime internals',
  },
  {
    id: 'esco:typescript',
    label: 'TypeScript',
    family: 'Programming Languages',
    escoSlug: 'esco:typescript',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Static typing, generics, utility types, and compiler configuration',
  },
  {
    id: 'esco:react',
    label: 'React',
    family: 'Frontend Frameworks',
    escoSlug: 'esco:react',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Component architecture, hooks, state management, and performance optimization',
  },
  {
    id: 'esco:nodejs',
    label: 'Node.js',
    family: 'Backend Development',
    escoSlug: 'esco:nodejs',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Event loop, streams, clustering, and backend framework patterns',
  },
  {
    id: 'esco:fastapi',
    label: 'FastAPI',
    family: 'Backend Frameworks',
    escoSlug: 'esco:fastapi',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Async Python APIs, Pydantic validation, OpenAPI generation, and dependency injection',
  },
  {
    id: 'esco:postgresql',
    label: 'PostgreSQL',
    family: 'Databases',
    escoSlug: 'esco:postgresql',
    onetSoc: 'onet:15-1242.00',
    nsqfLevel: 5,
    description: 'Advanced PostgreSQL features, indexing, partitioning, and replication',
  },
  {
    id: 'esco:linux',
    label: 'Linux & Shell Scripting',
    family: 'DevOps & Infrastructure',
    escoSlug: 'esco:linux',
    onetSoc: 'onet:15-1244.00',
    nsqfLevel: 4,
    description: 'System administration, shell scripting, process management, and permissions',
  },
  {
    id: 'esco:ci-cd',
    label: 'CI/CD Pipelines',
    family: 'DevOps & Infrastructure',
    escoSlug: 'esco:ci-cd',
    onetSoc: 'onet:15-1244.00',
    nsqfLevel: 5,
    description: 'Pipeline design, GitHub Actions/GitLab CI, testing gates, and deployment strategies',
  },
  {
    id: 'esco:system-design',
    label: 'System Design',
    family: 'Architecture',
    escoSlug: 'esco:system-design',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 7,
    description: 'Scalability patterns, distributed systems, CAP theorem, and architecture trade-offs',
  },
  {
    id: 'esco:oop',
    label: 'Object-Oriented Programming',
    family: 'Computer Science Fundamentals',
    escoSlug: 'esco:oop',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'SOLID principles, design patterns, inheritance, and polymorphism',
  },
  {
    id: 'esco:operating-systems',
    label: 'Operating Systems',
    family: 'Computer Science Fundamentals',
    escoSlug: 'esco:operating-systems',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 6,
    description: 'Process scheduling, memory management, file systems, and concurrency',
  },
  {
    id: 'esco:computer-networks',
    label: 'Computer Networks',
    family: 'Computer Science Fundamentals',
    escoSlug: 'esco:computer-networks',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 6,
    description: 'TCP/IP, HTTP/2/3, DNS, TLS, and network troubleshooting',
  },
  {
    id: 'esco:testing',
    label: 'Software Testing',
    family: 'Quality Assurance',
    escoSlug: 'esco:testing',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'Unit, integration, e2e testing, TDD, and test automation strategies',
  },
  {
    id: 'esco:cloud-basics',
    label: 'Cloud Fundamentals',
    family: 'DevOps & Infrastructure',
    escoSlug: 'esco:cloud-basics',
    onetSoc: 'onet:15-1244.00',
    nsqfLevel: 5,
    description: 'AWS/GCP/Azure core services, IAM, networking, and serverless basics',
  },
  {
    id: 'esco:kubernetes',
    label: 'Kubernetes',
    family: 'DevOps & Infrastructure',
    escoSlug: 'esco:kubernetes',
    onetSoc: 'onet:15-1244.00',
    nsqfLevel: 6,
    description: 'Pods, services, ingress, helm, operators, and cluster management',
  },
  {
    id: 'esco:pandas',
    label: 'Pandas & Data Analysis',
    family: 'Data Science',
    escoSlug: 'esco:pandas',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 5,
    description: 'DataFrames, cleaning, transformation, aggregation, and visualization',
  },
  {
    id: 'esco:statistics',
    label: 'Statistics & Probability',
    family: 'Data Science',
    escoSlug: 'esco:statistics',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 6,
    description: 'Descriptive/inferential stats, hypothesis testing, regression, and experimental design',
  },
  {
    id: 'esco:powerbi',
    label: 'Power BI / Tableau',
    family: 'Data Visualization',
    escoSlug: 'esco:powerbi',
    onetSoc: 'onet:15-1242.00',
    nsqfLevel: 5,
    description: 'Dashboard design, DAX/calculated fields, data modeling, and storytelling',
  },
  {
    id: 'esco:machine-learning',
    label: 'Machine Learning',
    family: 'Data Science',
    escoSlug: 'esco:machine-learning',
    onetSoc: 'onet:15-1252.00',
    nsqfLevel: 7,
    description: 'Supervised/unsupervised learning, model evaluation, feature engineering, and MLOps',
  },
  {
    id: 'esco:embedded-c',
    label: 'Embedded C',
    family: 'Embedded Systems',
    escoSlug: 'esco:embedded-c',
    onetSoc: 'onet:17-2061.00',
    nsqfLevel: 5,
    description: 'Memory-constrained programming, registers, interrupts, and RTOS basics',
  },
  {
    id: 'esco:plc-programming',
    label: 'PLC Programming',
    family: 'Embedded Systems',
    escoSlug: 'esco:plc-programming',
    onetSoc: 'onet:17-2061.00',
    nsqfLevel: 5,
    description: 'Ladder logic, structured text, industrial protocols, and HMI integration',
  },
  {
    id: 'esco:cad-solidworks',
    label: 'CAD (SolidWorks)',
    family: 'Mechanical Design',
    escoSlug: 'esco:cad-solidworks',
    onetSoc: 'onet:17-2061.00',
    nsqfLevel: 5,
    description: 'Parametric modeling, assemblies, drawings, and simulation basics',
  },
  {
    id: 'esco:circuit-design',
    label: 'Circuit Design',
    family: 'Electronics',
    escoSlug: 'esco:circuit-design',
    onetSoc: 'onet:17-2061.00',
    nsqfLevel: 5,
    description: 'Schematic capture, PCB layout, signal integrity, and EMC considerations',
  },
  {
    id: 'esco:matlab',
    label: 'MATLAB',
    family: 'Engineering Computation',
    escoSlug: 'esco:matlab',
    onetSoc: 'onet:17-2061.00',
    nsqfLevel: 5,
    description: 'Numerical computing, Simulink, signal processing, and control systems',
  },
  {
    id: 'esco:database-design',
    label: 'Database Design',
    family: 'Data & Backend',
    escoSlug: 'esco:database-design',
    onetSoc: 'onet:15-1242.00',
    nsqfLevel: 6,
    description: 'ER modeling, normalization, denormalization strategies, and schema evolution',
  },
];

export const SKILL_IDS = SKILLS.map(s => s.id);

export const SKILL_MAP = new Map(SKILLS.map(s => [s.id, s]));

export function getSkill(id: string): Skill | undefined {
  return SKILL_MAP.get(id);
}

export function getSkillsByFamily(family: string): Skill[] {
  return SKILLS.filter(s => s.family === family);
}

export const SKILL_FAMILIES = Array.from(new Set(SKILLS.map(s => s.family)));

export const DEMO_NOW_ISO = '2026-12-03T10:30:00+05:30';

export interface StudentSkill {
  state: SkillState;
  confidence: number;
  expiresAt?: string;
  evidenceIds: string[];
  lastUpdated: string;
}

export const DEFAULT_SKILL_STATE: StudentSkill = {
  state: SkillState.CLAIMED,
  confidence: 0,
  evidenceIds: [],
  lastUpdated: DEMO_NOW_ISO,
};