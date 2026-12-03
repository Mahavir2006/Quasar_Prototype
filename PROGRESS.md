# AXIOM Placement OS - Build Progress

## ✅ COMPLETED

### Project Setup
- [x] Package.json with all dependencies (Next.js 15, React 18, Tailwind v4, Radix UI, Motion, GSAP, d3, Three.js, Zustand, @noble/crypto, etc.)
- [x] TypeScript config (strict mode, noUncheckedIndexedAccess)
- [x] Next.js config (output: export, static)
- [x] Global CSS with Tailwind v4 @theme tokens (custom color palette, typography, utilities)
- [x] ESLint/Prettier config

### Design System Tokens (src/lib/)
- [x] `motion.ts` - Animation constants (ease, spring, durations, stagger, enter/exit variants)
- [x] `labels.ts` - Canonical vocabulary (SkillState, ApprovalGateStatus, GapType, AppealOutcome, ConsentScope, ReasonCodes, DriveCompany, PersonaType, SectionId)
- [x] `prng.ts` - Deterministic Mulberry32 PRNG seeded from "AXIOM-2027"
- [x] `format.ts` - Formatting utilities (date, percentage, numbers, confidence, expiry, hash, etc.) using DEMO_NOW
- [x] `canonical-json.ts` - Stable JSON serialization for hashing
- [x] `tokens.ts` - Design tokens (z-index, spacing, radius, shadows, colors, avatar gradients)

### Data Layer (src/data/)
- [x] `skills.ts` - 30 skills with ESCO/O*NET/NSQF mappings, families, descriptions
- [x] `cohort.ts` - 240 students (200 degree + 40 polytechnic) with deterministic generation:
  - Departments: CE(62), IT(58), EXTC(44), MECH(36), POLY_ELX(16), POLY_CE(14), POLY_MECH(10)
  - Gender ~40% F / 60% M
  - Skills with 5-state lifecycle (CLAIMED → OBSERVED → EVIDENCE_LINKED → VERIFIED → EXPIRED)
  - CGPA, backlogs, mock scores, readiness, consent scopes
  - 6 drives with requirements
  - Policy versions v1.0-v1.3
  - Kestrel fixture: 112 eligible (96 degree, 16 poly), 50 academic-blocked, 78 skill-blocked
  - Cut-set: SQL 41, Docker 23, Git 4, REST 0, DSA 0
  - Plans A/B/C/B'/Generic with p25/p50/p75 bands
  - Fairness scenarios (Plan B fails at 0.74 IR)

### Engine Layer (src/engine/) - Pure TypeScript, No React
- [x] `policy.ts` - Policy evaluator with JSON rule AST, counterfactual generation
- [x] `cutset.ts` - Single-skill unlock counts U(s), blocker set analysis
- [x] `plans.ts` - Plan simulation with seeded propensity, monotonic slider response, p25/p50/p75 bands
- [x] `fairness.ts` - 4/5ths rule (Impact Ratio), pathway/department/gender groups, suggested fix engine
- [x] `ledger.ts` - SHA-256 hash chain (genesis + 48 events), verifyChain(), tamper demo
- [x] `credentials.ts` - W3C VC JSON-LD (Open Badges 3.0), Ed25519 sign/verify with @noble/curves
- [x] `readiness.ts` - Readiness = Σ(w_s · credit) / Σ w_s, credits per state, role breakdowns
- [x] `gap.ts` - 3-way gap classification (Actual/Evidence/Recency), ranked by impact
- [x] `scheduler.ts` - Constraint solver (backtracking), 3 deliberate conflicts, email parser

---

## 🔄 IN PROGRESS / REMAINING

### Store Layer (src/store/)
- [ ] Zustand slices: session, student, officer, recruiter, ledger, tour, ui
- [ ] Persist middleware for demo persona + tour-seen
- [ ] Reset demo (Shift+R) action

### UI Primitives (src/components/ui/)
- [ ] Button (primary/secondary/ghost/danger, magnetic variant, border-beam)
- [ ] Card (flat/raised/spotlight)
- [ ] Badge (skill states, eligibility states)
- [ ] Tabs (glide indicator)
- [ ] Sheet (right), Dialog, Popover, Tooltip
- [ ] Command (cmdk), Toast (sonner restyled)
- [ ] Skeleton, Stat (odometer), Switch, Slider (orange fill, mono readout)
- [ ] Kbd, Chip (mono for taxonomy IDs), ExplainPanel (5 required props)

### Effects Components (src/components/fx/)
- [ ] Spotlight, BorderBeam, Aurora, GridMask
- [ ] Scramble, FlipWords, WordReveal, Ticker, Marquee
- [ ] Magnetic, TracingBeam, Grain, Cursor, ScrollProgress

### Chart Components (src/components/charts/)
- [ ] Radar, Heatmap, Histogram, Sankey, BandBars, Gauge, RingProgress, Odometer

### Landing Page (src/app/page.tsx + src/components/landing/)
- [ ] Section 1: Hero (100svh) - headline, R3F proof lattice, CTAs
- [ ] Section 2: Problem - tracing beam, glitch-resolve to Verified badge
- [ ] Section 3: Loop (pinned 400vh) - ring diagram, product mocks, return path
- [ ] Section 4: Evidence-gated skills - state machine, blocked git push
- [ ] Section 5: Wind Tunnel teaser - canvas airflow, counter 240→112
- [ ] Section 6: Trust & Governance - three lanes, audit ledger animation
- [ ] Section 7: Stats band - tickers with source labels
- [ ] Section 8: Final CTA + footer
- [ ] Lenis + GSAP ScrollTrigger integration
- [ ] Floating dock nav, scroll progress, marquee wordmarks

### App Shell (src/app/app/page.tsx + src/components/product/shell/)
- [ ] Single client page with hash routing (#student/passport, #officer/wind-tunnel)
- [ ] Collapsible sidebar (icons + labels, glide-active pill via layoutId)
- [ ] Top bar: search (Cmd+K), notifications, tenant switcher
- [ ] Floating persona pill (Student/Officer/Recruiter) with glide indicator
- [ ] Prototype disclosure chip + popover
- [ ] Page-transition curtain (orange hairline wipe)
- [ ] Custom cursor (ring, hidden on touch, no text input interference)

### Student Workspace (src/components/product/student/)
- [ ] Evidence Passport - asymmetric grid, confidence bands, evidence chips, sheet with timeline
- [ ] Verify Now (SQL flagship) - consent modal, repo scan streaming, repo-mutation, walkthrough, stamp animation
- [ ] Proof-Carrying Resume - 3D tilt card, flip to signed VC, QR, verify signature
- [ ] Three-way Skill Gap - radar chart, gap chips by type, generate Learning Path
- [ ] Learning Path - dnd-kit timeline, proof-producing tasks, progress rings
- [ ] Mock Drive - 3 rounds (aptitude, coding, interview), countdown, report with heatmap
- [ ] Drives & Appeals - eligibility list, drawer with reason codes, counterfactual, appeal form
- [ ] Privacy & Consent - toggles, revocation cascade animation, access log, under-18 mode

### Officer Workspace (src/components/product/officer/)
- [ ] Cohort Dashboard - KPI tickers, skill heatmap, readiness histogram, early-warning list
- [ ] **Wind Tunnel (HERO)** - Canvas 2D particle flow (240 particles), academic + skill gates, eligible collector
  - Real-time re-tween on control change (no restart)
  - Requirement toggles, CGPA/backlog sliders, min skills slider
  - Plans A/B/C/B'/Generic with assumption drawers (α/β sliders)
  - Results rail: odometer, cut-set ranking bars, plan comparison chart, fairness IR bars
  - Fairness table, Plan B fail callout, Apply B' button
  - Send for approval → ApprovalGate proposal
- [ ] Policy Studio - Visual rule builder (dnd-kit), JSON AST preview, version timeline, Test against cohort
- [ ] ApprovalGate Queue - AI proposals, A/E/O/R shortcuts, ledger events
- [ ] Drive Calendar - Week/month, drag-drop, conflict highlighting, optimize (scheduler), email parser
- [ ] Demand (JD Profiler) - JD paste, extraction, skill chips, required/preferred
- [ ] Mock Setup - Question bank, AI drafts in DRAFT, blueprint versioning
- [ ] Governance - Audit ledger (verify/tamper/restore), RLS Leak Probe, consent vault
- [ ] Reports - NAAC/NIRF export simulation

### Recruiter Workspace (src/components/product/recruiter/)
- [ ] Candidates - Scoped search, Verified skill filters, Match Reason Codes, evidence chips
- [ ] Shortlist - Kanban (Suggested→Shortlisted→Interview→Offer), ApprovalGate on move
- [ ] Schedule & Offers - Timeline visuals
- [ ] Role Intake - JD Profiler reuse

### Architecture Page (src/app/architecture/page.tsx)
- [ ] Interactive SVG schematic with flowing packets
- [ ] 6 engine panels with hover detail, data flow animation

### Impact Page (src/app/impact/page.tsx)
- [ ] Animated KPI dashboard (synthetic baseline labels)
- [ ] 4 audiences, key outcomes, SEE panels, scalability timeline
- [ ] Unified Metric Dictionary with formulas
- [ ] Business Model strip

### Guided Demo (src/components/tour/)
- [ ] State machine with 11 steps
- [ ] Spotlight cutout (SVG mask + ResizeObserver)
- [ ] Caption card with progress segments
- [ ] Pause/resume/exit, any interaction pauses

### Global Systems
- [ ] Cmd+K Palette (navigation, actions, personas)
- [ ] Keyboard shortcuts (Shift+R, G+S/O/R, A/E/R/O, ?)
- [ ] Reduced-motion fallbacks (static for all effects)
- [ ] 404 page with hash-chain animation

### QA & Polish
- [ ] Performance pass (60fps landing scroll, Wind Tunnel, heatmap, kanban)
- [ ] Playwright smoke tests (all routes, 1280/1440/1920 screenshots)
- [ ] Zero console errors/warnings
- [ ] No layout shift, no dropped frames
- [ ] Accessibility (semantic HTML, ARIA, focus rings, contrast)

### Documentation
- [ ] README.md (pitch, run instructions, folder structure, data editing, presenter script)
- [ ] DECISIONS.md (all ambiguous choices documented)

---

## NEXT IMMEDIATE STEPS

1. **Create Zustand store slices** - Central state management
2. **Build UI primitives** - Foundation for all components
3. **Build effects components** - Visual polish primitives
4. **Build chart components** - Data visualization
5. **Landing page sections** - Scroll storytelling
6. **App shell + routing** - Hash-based navigation
7. **Officer Wind Tunnel** - Hero feature, most polish
8. **Student workspace** - Core user flows
9. **Recruiter workspace** - Scoped views
10. **Architecture & Impact pages** - Interactive diagrams
11. **Guided Demo engine** - Judge-facing tour
12. **QA pass** - Playwright, performance, accessibility