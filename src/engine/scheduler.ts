export interface CalendarEvent {
  id: string;
  title: string;
  driveId: string;
  company: string;
  role: string;
  start: string;
  end: string;
  cohort: string[];
  room?: string;
  capacity?: number;
  type: 'test' | 'ppt' | 'interview' | 'workshop';
  status: 'scheduled' | 'conflict' | 'optimized';
}

export interface TimeSlot {
  start: string;
  end: string;
  room: string;
  capacity: number;
}

export interface ScheduleConflict {
  eventId: string;
  conflictType: 'cohort_overlap' | 'room_capacity' | 'exam_window' | 'room_double_booked';
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface ScheduleResult {
  events: CalendarEvent[];
  conflicts: ScheduleConflict[];
  optimized: boolean;
  moves: number;
}

const ROOMS = [
  { id: 'lab-1', name: 'Lab 1', capacity: 60 },
  { id: 'lab-2', name: 'Lab 2', capacity: 60 },
  { id: 'lab-3', name: 'Lab 3', capacity: 60 },
  { id: 'auditorium', name: 'Auditorium', capacity: 200 },
  { id: 'classroom-1', name: 'Classroom 1', capacity: 40 },
  { id: 'classroom-2', name: 'Classroom 2', capacity: 40 },
];

const EXAM_WINDOWS = [
  { start: '2026-12-10T09:00:00+05:30', end: '2026-12-10T12:00:00+05:30' },
  { start: '2026-12-11T09:00:00+05:30', end: '2026-12-11T12:00:00+05:30' },
  { start: '2026-12-12T09:00:00+05:30', end: '2026-12-12T12:00:00+05:30' },
];

const COHORTS = {
  CE: ['VP27-CE-001', 'VP27-CE-002', 'VP27-CE-003'],
  IT: ['VP27-IT-001', 'VP27-IT-002'],
  EXTC: ['VP27-EX-001', 'VP27-EX-002'],
  MECH: ['VP27-ME-001', 'VP27-ME-002'],
  POLY_ELX: ['VP27-PE-001', 'VP27-PE-002'],
  POLY_CE: ['VP27-PC-001', 'VP27-PC-002'],
  POLY_MECH: ['VP27-PM-001', 'VP27-PM-002'],
};

export function generateInitialSchedule(): CalendarEvent[] {
  return [
    {
      id: 'evt_001',
      title: 'Kestrel Systems - Online Test',
      driveId: 'drv_kestrel_2027_sde',
      company: 'Kestrel Systems',
      role: 'SDE Trainee',
      start: '2026-12-10T10:00:00+05:30',
      end: '2026-12-10T12:00:00+05:30',
      cohort: ['CE', 'IT'],
      room: 'lab-1',
      capacity: 60,
      type: 'test',
      status: 'conflict',
    },
    {
      id: 'evt_002',
      title: 'Lumen Analytics - PPT',
      driveId: 'drv_lumen_2027_ae',
      company: 'Lumen Analytics',
      role: 'Analytics Engineer',
      start: '2026-12-10T10:00:00+05:30',
      end: '2026-12-10T11:30:00+05:30',
      cohort: ['CE', 'IT'],
      room: 'auditorium',
      capacity: 200,
      type: 'ppt',
      status: 'conflict',
    },
    {
      id: 'evt_003',
      title: 'Northwind Labs - Coding Test',
      driveId: 'drv_northwind_2027_da',
      company: 'Northwind Labs',
      role: 'Data Analyst',
      start: '2026-12-11T14:00:00+05:30',
      end: '2026-12-11T16:00:00+05:30',
      cohort: ['CE', 'IT', 'POLY_CE'],
      room: 'lab-2',
      capacity: 60,
      type: 'test',
      status: 'scheduled',
    },
    {
      id: 'evt_004',
      title: 'Orbitly - Technical Interview',
      driveId: 'drv_orbitly_2027_be',
      company: 'Orbitly',
      role: 'Backend Engineer',
      start: '2026-12-12T10:00:00+05:30',
      end: '2026-12-12T13:00:00+05:30',
      cohort: ['CE', 'IT'],
      room: 'lab-3',
      capacity: 60,
      type: 'interview',
      status: 'conflict',
    },
    {
      id: 'evt_005',
      title: 'Finch & Co - Assessment',
      driveId: 'drv_finch_2027_sdet',
      company: 'Finch & Co',
      role: 'SDET (FinTech)',
      start: '2026-12-12T10:00:00+05:30',
      end: '2026-12-12T12:00:00+05:30',
      cohort: ['CE', 'IT', 'EXTC'],
      room: 'lab-3',
      capacity: 60,
      type: 'test',
      status: 'conflict',
    },
    {
      id: 'evt_006',
      title: 'Helix Robotics - Practical Test',
      driveId: 'drv_helix_2027_ec',
      company: 'Helix Robotics',
      role: 'Embedded & Controls',
      start: '2026-12-13T10:00:00+05:30',
      end: '2026-12-13T13:00:00+05:30',
      cohort: ['EXTC', 'MECH', 'POLY_ELX', 'POLY_MECH'],
      room: 'lab-1',
      capacity: 60,
      type: 'test',
      status: 'scheduled',
    },
    {
      id: 'evt_007',
      title: 'Kestrel Systems - Interview Round 1',
      driveId: 'drv_kestrel_2027_sde',
      company: 'Kestrel Systems',
      role: 'SDE Trainee',
      start: '2026-12-14T10:00:00+05:30',
      end: '2026-12-14T13:00:00+05:30',
      cohort: ['CE', 'IT'],
      room: 'classroom-1',
      capacity: 40,
      type: 'interview',
      status: 'scheduled',
    },
    {
      id: 'evt_008',
      title: 'University Exam - CE Semester',
      driveId: 'exam_ce',
      company: 'University',
      role: 'Exam',
      start: '2026-12-10T09:00:00+05:30',
      end: '2026-12-10T12:00:00+05:30',
      cohort: ['CE'],
      room: 'auditorium',
      capacity: 200,
      type: 'test',
      status: 'scheduled',
    },
  ];
}

function timeOverlaps(start1: string, end1: string, start2: string, end2: string): boolean {
  return new Date(start1) < new Date(end2) && new Date(start2) < new Date(end1);
}

function cohortOverlaps(cohort1: string[], cohort2: string[]): boolean {
  return cohort1.some(c => cohort2.includes(c));
}

function isExamWindow(start: string, end: string): boolean {
  return EXAM_WINDOWS.some(window =>
    timeOverlaps(start, end, window.start, window.end)
  );
}

export function detectConflicts(events: CalendarEvent[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];

  for (let i = 0; i < events.length; i++) {
    const e1 = events[i];
    if (!e1) continue;
    for (let j = i + 1; j < events.length; j++) {
      const e2 = events[j];
      if (!e2) continue;

      if (!timeOverlaps(e1.start, e1.end, e2.start, e2.end)) continue;

      if (cohortOverlaps(e1.cohort, e2.cohort)) {
        conflicts.push({
          eventId: e1.id,
          conflictType: 'cohort_overlap',
          description: `${e1.title} overlaps with ${e2.title} for cohort ${e1.cohort.filter(c => e2.cohort.includes(c)).join(', ')}`,
          severity: 'high',
        });
      }

      if (e1.room === e2.room && e1.room) {
        conflicts.push({
          eventId: e1.id,
          conflictType: 'room_double_booked',
          description: `${e1.title} and ${e2.title} both booked in ${e1.room}`,
          severity: 'high',
        });
      }
    }

    if (isExamWindow(e1.start, e1.end) && e1.type !== 'test') {
      conflicts.push({
        eventId: e1.id,
        conflictType: 'exam_window',
        description: `${e1.title} scheduled during university exam window`,
        severity: 'high',
      });
    }
  }

  return conflicts;
}

function findAvailableSlot(event: CalendarEvent, events: CalendarEvent[], preferredDate: Date): { start: string; end: string; room: string } | null {
  const duration = new Date(event.end).getTime() - new Date(event.start).getTime();
  const daysToTry = 7;

  for (let day = 0; day < daysToTry; day++) {
    const tryDate = new Date(preferredDate);
    tryDate.setDate(tryDate.getDate() + day);

    for (const room of ROOMS) {
      if (room.capacity < (event.capacity || 30)) continue;

      const slotStart = new Date(tryDate);
      slotStart.setHours(10, 0, 0, 0);
      const slotEnd = new Date(slotStart.getTime() + duration);

      const conflicting = events.some(e =>
        e.room === room.id &&
        timeOverlaps(slotStart.toISOString(), slotEnd.toISOString(), e.start, e.end)
      );

      if (!conflicting && !isExamWindow(slotStart.toISOString(), slotEnd.toISOString())) {
        return {
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
          room: room.id,
        };
      }
    }
  }

  return null;
}

export function optimizeSchedule(events: CalendarEvent[]): ScheduleResult {
  const conflicts = detectConflicts(events);
  const optimizedEvents = [...events];
  let moves = 0;

  const conflictEvents = optimizedEvents.filter(e => conflicts.some(c => c.eventId === e.id));

  for (const event of conflictEvents) {
    if (event.type === 'test' && event.driveId === 'exam_ce') continue;

    const preferredDate = new Date(event.start);
    const slot = findAvailableSlot(event, optimizedEvents, preferredDate);

    if (slot) {
      event.start = slot.start;
      event.end = slot.end;
      event.room = slot.room;
      event.status = 'optimized';
      moves++;
    }
  }

  const remainingConflicts = detectConflicts(optimizedEvents);

  return {
    events: optimizedEvents,
    conflicts: remainingConflicts,
    optimized: moves > 0,
    moves,
  };
}

export function parseRecruiterEmail(emailText: string): {
  dates: string[];
  stages: string[];
  branches: string[];
  rooms: string[];
} {
  const dates: string[] = [];
  const stages: string[] = [];
  const branches: string[] = [];
  const rooms: string[] = [];

  const dateMatches = emailText.match(/\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}-\d{2}-\d{2}/g);
  if (dateMatches) dates.push(...dateMatches);

  const stageKeywords = ['test', 'interview', 'ppt', 'presentation', 'assessment', 'coding', 'technical', 'hr'];
  for (const keyword of stageKeywords) {
    if (emailText.toLowerCase().includes(keyword)) stages.push(keyword);
  }

  const branchKeywords = ['CE', 'IT', 'EXTC', 'MECH', 'Computer', 'Electronics', 'Mechanical'];
  for (const keyword of branchKeywords) {
    if (emailText.toUpperCase().includes(keyword.toUpperCase())) branches.push(keyword);
  }

  const roomKeywords = ['lab 1', 'lab 2', 'lab 3', 'auditorium', 'classroom', 'conference'];
  for (const keyword of roomKeywords) {
    if (emailText.toLowerCase().includes(keyword)) rooms.push(keyword);
  }

  return { dates, stages, branches, rooms };
}

export function createScheduleProposal(parsed: ReturnType<typeof parseRecruiterEmail>): CalendarEvent[] {
  return parsed.dates.map((date, i) => ({
    id: `prop_${Date.now()}_${i}`,
    title: `Parsed: ${parsed.stages[i] || 'Event'}`,
    driveId: 'parsed',
    company: 'Recruiter',
    role: 'Role',
    start: `${date}T10:00:00+05:30`,
    end: `${date}T12:00:00+05:30`,
    cohort: parsed.branches.length > 0 ? parsed.branches : ['CE', 'IT'],
    room: parsed.rooms[i] || 'lab-1',
    capacity: 60,
    type: (parsed.stages[i] as CalendarEvent['type']) || 'test',
    status: 'scheduled',
  }));
}