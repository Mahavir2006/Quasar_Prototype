# AXIOM — Master Build Prompt (v2)

> Paste everything below this line into your AI coding agent. It is self-contained: it does not assume the agent can read your deck or report.

---

## 0. OPERATING CONTRACT

You are a senior product designer and creative front-end engineer (the kind who ships for Linear, Vercel, Stripe and Awwwards-winning studios). Build **AXIOM, a Placement Operating System for colleges**, as a **complete, frontend-only, hardcoded-data prototype** for the Quasar 5.0 hackathon (EdTech, PS ID 03, team `npm_irritated`, Vasantdada Patil Pratishthan's College of Engineering & Visual Arts, "VPPCOE&VA").

Rules of engagement:

1. **Do not ask questions.** Make confident decisions. If something is ambiguous, pick the option that best serves the story in section 1 and record it in `DECISIONS.md`.
2. **Precedence when sections conflict:** Section 7 (fixtures) > Section 6 (vocabulary) > everything else.
3. **Work in the phases of section 16.** After every phase run `npm run typecheck && npm run test:sim && npm run build`. Never move on with red gates.
4. **No placeholders.** No lorem ipsum, no TODOs, no "coming soon" tiles, no dead buttons. Every visible control does something believable.
5. **If a library version conflicts** (for example React 19 vs a peer dependency), choose the nearest working alternative, and log it under "Deviations" in the README. Never silently drop a feature.
6. **Finish.** Leave a working `npm run dev` and a successful `npm run build`. Do not stop at a skeleton.

---

## 1. WHAT THIS IS, AND WHAT JUDGES MUST FEEL

**Thesis (use this wording in the README and the architecture page):** Connect what students can *provably demonstrate*, what industry *actually demands*, how institutions *rehearse and close cohort bottlenecks* through deterministic policy cut-sets, and how hiring is *executed*, inside one explainable, cryptographically auditable, privacy-safe placement operating system.

**Closed loop:** PROVE → DIAGNOSE → REHEARSE → EXECUTE, and "results update student readiness" returns to PROVE.

**Hero feature:** the *Policy-as-Code Cut-Set Placement Wind Tunnel*. It finds the exact single skills blocking students from a drive, compares improvement plans, runs a 4/5ths fairness check, and routes the plan through a human ApprovalGate. This screen gets the most polish in the entire product.

**Four product principles (visible in copy and behaviour):**
- *Evidence over claims.* No skill is ever Verified without attached proof and a verification event.
- *Gap to growth.* Learning tasks are proof-producing, not link dumps.
- *Fair and explainable.* Eligibility is deterministic, versioned, reproducible, appealable. Never an LLM prompt.
- *Human-controlled.* AI only proposes; authorised people approve; a SHA-256 ledger records it.

**The #1 goal:** it must look like a hand-crafted product from a top-tier design studio, **not AI-generated and not a template**. A judge should think "this is a real funded startup". Smoothness (consistent 60 fps) matters as much as beauty. Draw inspiration from Aceternity UI, Magic UI, 21st.dev, React Bits, Linear, Vercel, Raycast, Stripe, Resend and Framer sites. Re-implement effects in original code. Do not paste components verbatim.

**Success criteria (self-check before declaring done):**
- A stranger can open `/`, scroll, click "Launch live demo", and understand the product in under 60 seconds.
- The Guided Demo runs end to end without error and can be interrupted at any moment without breaking state.
- The Wind Tunnel reproduces the exact fixture numbers in section 7 and the unit tests prove it.
- No console errors or warnings. No layout shift on load. No dropped frames on landing scroll or in the Wind Tunnel.
- Zero emoji anywhere. No default Tailwind blue/indigo/purple anywhere.

---

## 2. HARD CONSTRAINTS

- **Frontend only.** No backend, API routes, database, auth, env keys or network calls. Fonts must be self-hosted via npm packages. After `npm install` the app must work **offline**.
- **All data hardcoded** in `/src/data/*.ts`, strongly typed, **internally consistent**: the same students and numbers appear everywhere. Generated deterministically by a seeded PRNG. Nothing random per load. No `Math.random()` or `Date.now()` during render (hydration safety). Use a frozen `DEMO_NOW = 2026-12-03T10:30:00+05:30`.
- "AI" and "async" actions are **simulated** with believable latency plus streaming text or progress, all timer-driven.
- State lives in **Zustand**, in memory. `localStorage` only for the demo persona and tour-seen flag. **Reset demo** (Shift+R, or palette command) restores everything.
- **Dark theme only.** Desktop-first at 1440 px. Must look correct at 1280 and 1920, and degrade gracefully at tablet and mobile (landing fully responsive; /app collapses sidebar to a bottom sheet nav and stacks panels).
- **Honest disclosure.** A subtle "Prototype · simulated data" chip in the app shell opens a "Prototype scope" popover that mirrors the deck's disclosure: **BUILT** (UI flows: profile, consent, eligibility, appeals, audit ledger, signing and hashing run for real in-browser), **LIMITED** (curated JDs, sandboxed code), **SIMULATED** (email replies, forecasts, accreditation export, sandbox execution, CP-SAT scheduling). Never claim legal certification or guaranteed placement outcomes anywhere in the UI.

---

## 3. STACK (pinned intent; use latest compatible)

| Concern | Choice |
|---|---|
| Framework | **Next.js 15 App Router**, `output: 'export'`, React 19, TypeScript **strict** (`noUncheckedIndexedAccess`) |
| Styling | **Tailwind CSS v4** with CSS-first `@theme` tokens (custom palette, not default). Radix primitives (`@radix-ui/react-dialog`, `popover`, `tooltip`, `tabs`, `switch`, `slider`, `scroll-area`, `dropdown-menu`) **restyled heavily**. Never ship the default shadcn look. |
| UI motion | `motion` (import from `motion/react`) for layout, shared-element, presence, gesture |
| Scroll storytelling | `gsap` + `ScrollTrigger` (**landing only**) |
| Smooth scroll | `lenis` (**landing, architecture and impact only; never inside /app**) |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` for **one** hero object. `next/dynamic` with `ssr:false`, mounted after `requestIdleCallback`, with a CSS/SVG fallback |
| Charts | `d3-scale`, `d3-shape`, `d3-array`, `d3-interpolate`, `d3-sankey` plus **custom SVG rendered by React**. No chart library with default styling. |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` (kanban, policy blocks, learning path, calendar) |
| Command palette | `cmdk` |
| Toasts | `sonner`, fully restyled |
| Icons | `lucide-react` (1.5 px stroke) + custom animated SVG icons (shield/verify, hash-chain, wind-tunnel) |
| State | `zustand` (+ `persist` for demo persona only) |
| Crypto | `@noble/hashes` (sync SHA-256) and `@noble/curves` (real **Ed25519** sign/verify) |
| Code highlighting | `sugar-high` or a tiny custom tokenizer (SQL, Python, JSON, TS). Not shiki. |
| QR | `uqr` or `qrcode-generator` (real QR of the verification URL) |
| Fonts | `geist` npm package (Geist Sans and Geist Mono, via `next/font/local`) and `@fontsource/instrument-serif` (italic). **Not Inter/Roboto/Poppins.** |
| Utils | `clsx`, `tailwind-merge` |
| Tests/QA | `vitest` (simulation tests), `@playwright/test` (smoke and screenshots), `eslint`, `prettier` |

No other dependencies. Dynamic-import anything heavy (R3F, d3-sankey, Playwright-only code, sugar-high on first need).

**Scripts required in `package.json`:** `dev`, `build`, `start`, `typecheck`, `lint`, `test:sim`, `qa` (Playwright smoke: visit every route, collect console errors, screenshot at 1280/1440/1920), `check` (typecheck + lint + test:sim + build).

---

## 4. REPO STRUCTURE

```
src/
  app/
    layout.tsx            // fonts, providers, grain overlay, cursor, toaster
    page.tsx              // landing (client sections, dynamic hero 3D)
    app/page.tsx          // single client "product" page (see 9.2)
    architecture/page.tsx
    impact/page.tsx
    not-found.tsx
  components/
    ui/                   // Button, Card, Badge, Tabs, Sheet, Dialog, Tooltip, Command, Skeleton, Stat, Switch, Slider...
    fx/                   // Spotlight, BorderBeam, Aurora, GridMask, Scramble, FlipWords, WordReveal, Ticker, Marquee, Magnetic, TracingBeam, Grain, Cursor, ScrollProgress
    charts/               // Radar, Heatmap, Histogram, Sankey, BandBars, Gauge, RingProgress, Odometer
    landing/              // 8 section components
    product/
      student/ officer/ recruiter/ shell/ shared/
    tour/                 // GuidedDemo engine, Spotlight cutout, CaptionCard, ProgressBar
  data/                   // *.ts (typed, deterministic)
  engine/                 // PURE functions: policy, cutset, plans, fairness, readiness, gap, ledger, credential, scheduler
    __tests__/            // fixtures.test.ts etc.
  store/                  // zustand slices: session, student, officer, recruiter, ledger, tour, ui
  lib/                    // motion.ts, tokens.ts, labels.ts, prng.ts, format.ts, canonical-json.ts
  styles/globals.css
scripts/qa.ts
README.md  DECISIONS.md
```

---

## 5. DESIGN SYSTEM (define first, in tokens, then use everywhere)

### 5.1 Colour tokens (Tailwind v4 `@theme`)

```css
@theme {
  /* surfaces */
  --color-bg-0:#09090B; --color-bg-1:#0E0E11; --color-bg-2:#151519; --color-bg-3:#1C1C21;
  --color-line:rgb(255 255 255 / .07); --color-line-strong:rgb(255 255 255 / .12);
  /* ink (all >= 4.5:1 on bg-0..bg-2) */
  --color-ink-1:#F4F4F5; --color-ink-2:#B4B4BC; --color-ink-3:#8B8B94;
  /* ember (brand orange: used as LIGHT, not paint) */
  --color-ember-50:#FFF1DD; --color-ember-200:#FFD28A; --color-ember-300:#FFB23E;
  --color-ember-500:#FF8A00; --color-ember-600:#FF6A00; --color-ember-800:#7A3A00; --color-ember-950:#2A1500;
  /* semantic (states only; desaturated for dark UI) */
  --color-ok:#5FBF8F; --color-pend:#D6B35A; --color-block:#E5676B; --color-info:#6E9BD1;
  --radius-xs:6px; --radius-sm:10px; --radius-md:14px; --radius-lg:20px;
}
```

Notes:
- `--color-pend` is deliberately yellow-leaning so it never reads as brand orange.
- **Orange rules:** key numerals, active indicators, primary CTA, focus rings, and glows at **at most 12% opacity**. Max **two** border-beams on screen at once. No orange backgrounds on large areas. No purple-blue gradients anywhere.
- Skill-state colours: Claimed = neutral hollow dot; Observed = info; Evidence-linked = pend; Verified = ok; Expired = ok but dashed ring plus clock glyph (verified-but-stale). Blocked/ineligible = block.

### 5.2 Typography
- UI: **Geist Sans**. Data, hashes, IDs, labels, reason codes: **Geist Mono** with `font-variant-numeric: tabular-nums` on every number.
- Editorial accent: **Instrument Serif Italic**, **max one word per headline**.
- Scale (clamp-based): display-xl `clamp(56px,7vw,112px)/0.95`, tracking `-0.045em`; display-l 64/1; h1 40/1.1; h2 28/1.2; h3 20/1.3; body 15/1.6; small 13/1.5; mono-label 11 uppercase, tracking `0.08em`.
- `font-display: swap` with size-adjusted fallback so there is zero layout shift.

### 5.3 Surfaces and craft
- 1 px hairline borders (white 6–10% alpha). Subtle inner top-edge highlight (`inset 0 1px 0 rgb(255 255 255 / .05)`). Layered soft shadows. Radii 6/10/14/20. 4/8 px grid.
- **Glass only** on the floating persona pill, command palette and tooltips. Never on large animated areas (perf).
- Film grain: generated **once** into a canvas → data URL → static tiled overlay at 3–4% opacity. Never animated.
- Faint dot/grid backgrounds with radial mask fades. Custom scrollbars. Selection colour is brand orange (`::selection`).
- **Vary rhythm and density.** Asymmetric bento layouts, mixed tile sizes, numbered mono eyebrows like `03 / 08`. Avoid card-in-card-in-card with identical shadows and avoid equal three-column feature rows.
- Avatars are procedural gradient monograms seeded from the student id (warm-neutral hues, not rainbow).

### 5.4 Motion language (`/src/lib/motion.ts`, reuse everywhere)

```ts
export const ease = [0.22, 1, 0.36, 1] as const;
export const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;
export const dur = { fast: .15, base: .25, slow: .45, cinematic: .7 } as const;
export const stagger = 0.055; // 40-70ms range
export const enter = {
  hidden: { opacity: 0, y: 16, filter: 'blur(6px)' },
  show:   { opacity: 1, y: 0,  filter: 'blur(0px)', transition: { duration: dur.slow, ease } },
  exit:   { opacity: 0, y: -6, transition: { duration: dur.fast, ease } }, // exit faster than enter
};
```

- Everything that appears has an entrance; everything interactive has **hover, press and focus-visible** states. Focus ring is a 2 px orange ring with 2 px offset.
- Layout animations and shared-element transitions (`layoutId`) between list → detail and for glide-active pills.
- **Performance rules:** animate only `transform`, `opacity`, `filter` (and `clip-path` or `mask` carefully). Never animate width/height/top/left. `will-change` only on actively animating elements. Gate animations with IntersectionObserver. Pause offscreen canvases and loops. Limit simultaneous animated `blur` to about 6 elements. Use `content-visibility:auto` for below-fold sections. Respect `prefers-reduced-motion` with graceful static fallbacks (no parallax, no particles motion, no tickers; numbers just appear).
- Skeleton → content crossfades with shimmer. **No spinners.**

### 5.5 Primitives to build (restyled, all states)
Button (primary with border-beam, secondary, ghost, danger; magnetic variant), Card (flat, raised, spotlight), Badge (state badges for the 5 skill states and for Eligible/Not eligible/Pending), Tabs (glide indicator), Sheet (right), Dialog, Popover, Tooltip, Command, Toast, Skeleton, Stat (odometer), Switch, Slider (orange fill, mono value readout), Kbd, Chip (mono, for taxonomy ids and reason codes), `ExplainPanel` (see section 6.4).

### 5.6 Anti-"AI look" rules
Do **not**: centre everything; use gradient text outside one deliberate place; repeat the same card grid; use soft purple/blue glows; use emoji or stock icon sets as decoration; use "Welcome to…" copy; add effects that do not serve the story; use shadcn defaults; use rounded-2xl on everything; use huge drop shadows. **Do**: left-aligned editorial headlines, hairline grids, mono micro-labels, real data density, precise optical alignment of icons, consistent baselines, and one big idea per section.

### 5.7 Copy voice
Crisp, confident, specific to AXIOM. Short sentences. Evidence-first verbs (prove, verify, simulate, decide, approve). **Banned words:** seamless, unlock, empower, revolutionize, leverage, cutting-edge, next-gen, supercharge, "in today's fast-paced world". See Appendix A for approved strings.

---

## 6. CANONICAL VOCABULARY (single source of truth in `lib/labels.ts`; the user will rename later)

### 6.1 Skill lifecycle (5 states)
```ts
export enum SkillState { CLAIMED='CLAIMED', OBSERVED='OBSERVED', EVIDENCE_LINKED='EVIDENCE_LINKED', VERIFIED='VERIFIED', EXPIRED='EXPIRED' }
```
| State | Label | Meaning |
|---|---|---|
| CLAIMED | Claimed | Student-asserted; zero corroborating artefacts |
| OBSERVED | Observed | Indirect signal (keyword in bio, course attendance, "watched" link); insufficient proof |
| EVIDENCE_LINKED | Evidence-linked | One or more structured artefacts attached with a provenance hash (GitHub AST/commits, lab PDF, certificate) |
| VERIFIED | Verified | Passed a verification policy; carries `confidence 0.00–1.00` and `expires_at` |
| EXPIRED | Expired | `now > expires_at`; triggers a refresh prompt; history is never deleted |

**Server-style invariants, enforced in the store action and unit-tested:**
- Pushing code or linking a repo moves a skill to **EVIDENCE_LINKED at most. Never VERIFIED.**
- Marking a video or reading "watched" moves to **OBSERVED at most.**
- VERIFIED requires a `VerificationEvent` with `method ∈ { REPO_MUTATION, ARTIFACT_VIVA, MOCK_RUBRIC, MENTOR_ATTESTATION }`. Otherwise the action throws and the UI shows a blocked animation with "Needs proof".
- TTL is 180–365 days from verification.

### 6.2 ApprovalGate lifecycle
`DRAFT → PENDING_REVIEW → APPROVED | OVERRIDDEN (reason required) | REJECTED → EXECUTED`. Rejected proposals stay in the audit ledger permanently. Every proposal shows source agent, model and version, confidence, and what it will change.

### 6.3 Three-way gap classification
- **Actual Skill Gap** (Missing / Failed Mock) → assign practice set plus proof-producing mini-project.
- **Evidence Gap** (Claimed / Observed / Evidence-linked) → assign a fast Repo-Mutation or Artifact Viva, or request mentor verification. Never force beginner tutorials.
- **Recency Gap** (Expired) → assign a Refresh Micro-Task or targeted Mock retake.

The product must never confuse "lacks skill" with "lacks proof".

### 6.4 Explainability Contract
Every score, match, verification state and scenario output renders through one shared `<ExplainPanel>` that **requires** five fields: (1) what was assessed, (2) evidence and inputs used, (3) contributing factors plus confidence/limitations, (4) exact version (`rule_version`, `blueprint_version` or `model_version`), (5) next actionable step. Type-enforce it (all five props are required).

### 6.5 Other canonical terms
- Appeal outcomes: `Uphold`, `Correct Source Data & Re-Evaluate`, `Grant Authorized Policy Exception`, `Reject with Reason`. Policy exceptions are visually distinct from standard eligibility.
- Consent scopes: `GITHUB_READ`, `RECRUITER_DISCOVERY`, `ALUMNI_AGGREGATE`.
- Reason codes (examples): `MIN_CGPA_7_5`, `ZERO_ACTIVE_BACKLOGS`, `REQ_SQL_VERIFIED`, `REQ_DSA_VERIFIED`, `REQ_REST_VERIFIED`, `REQ_GIT_VERIFIED`, `REQ_DOCKER_VERIFIED`, `ALT_DB_MENTOR_VERIFIED`. Recruiter match codes: `MATCH_VERIFIED_SQL`, `MATCH_VERIFIED_FASTAPI`, `PASSED_BACKEND_MOCK_82`.
- Honest-estimate labels: **Measured Baseline** vs **User Assumptions** vs **Bounded Estimate (p25/p50/p75)**. Disclaimer text everywhere an estimate appears: *"Decision-support estimate over deterministic eligibility rules; not a guaranteed placement outcome."*
- Readiness is **never** a single opaque number: always show required-vs-preferred skill matches and states beside it.

---

## 7. DATA AND FIXTURES (the numbers must be *produced by* the per-student data)

### 7.1 Determinism
`lib/prng.ts`: mulberry32 seeded from a string hash of `"AXIOM-2027"`. Student generation, propensities, ledger payloads and calendar are all derived from it. A test hashes the whole dataset twice and asserts equality.

### 7.2 Tenant and cohort
Tenant `VPPCOE&VA`, Batch 2027, **240 students**:
- **Degree 200:** Computer Engineering 62, Information Technology 58, Electronics & Telecom (EXTC) 44, Mechanical 36.
- **Polytechnic (diploma, NSQF parity cohort) 40:** Electronics 16, Computer 14, Mechanical 10.
- Gender (used for fairness *monitoring only*; never an input to eligibility, readiness or prediction): roughly 40% F / 60% M, spread so every gender selection-rate ratio stays ≥ 0.92 in all scenarios.
- Student fields: `id, name, department, pathway (DEGREE|POLYTECHNIC), cgpa, activeBacklogs, gender, skills: Record<skillId,{state,confidence,expiresAt?,evidenceIds[]}>, mockScores, readiness, consent, evidenceRefs`.
- Names: realistic, fictional Indian names; no real public figures; unique ids like `VP27-CE-014`.
- A **Tenant B** exists only as a count (50 synthetic students) for the RLS Leak Probe. Its rows are never rendered.

### 7.3 Skills taxonomy (~30 skills)
Each has `id` (`esco:sql`-style slug as used in the policy AST), label, family, and mapping chips: ESCO slug, O\*NET-SOC (for example `onet:15-1252.00`), NSQF level (1–10). Mapping ids are **demo mappings**: show a tooltip "Demo mapping, not authoritative" and never imply they are official records.
Suggested skills: DSA, SQL, REST APIs, Git, Docker, Python, Java, JavaScript, TypeScript, React, Node.js, FastAPI, PostgreSQL, Linux, CI/CD, System Design, OOP, Operating Systems, Computer Networks, Testing, Cloud Basics, Kubernetes, Pandas, Statistics, Power BI / Tableau, Machine Learning, Embedded C, PLC Programming, CAD (SolidWorks), Circuit Design, MATLAB, Database Design.

### 7.4 THE KESTREL FIXTURE (exact; asserted by unit tests)

**Drive:** Kestrel Systems, SDE Trainee. Rule `v1.3` (rule id `rule_v4`; always display both): `CGPA ≥ 7.50`, `activeBacklogs = 0`, Verified (min confidence 0.70, non-expired) in **DSA, SQL, REST APIs, Git, Docker**. SQL may alternatively be satisfied by `MENTOR_ATTESTATION` on `esco:database-design` (code `ALT_DB_MENTOR_VERIFIED`).

**Cohort decomposition at the frozen snapshot S0:**

| Bucket | Total | Degree | Polytechnic |
|---|---|---|---|
| Cohort | 240 | 200 | 40 |
| **Currently eligible** | **112** | 96 | 16 |
| Blocked by academic gates (CGPA < 7.50 or backlogs > 0) | 50 | 38 | 12 |
| Pass academics, blocked **only** by skills | 78 | 66 | 12 |
| Total ineligible | 128 | 104 | 24 |

**Academic-blocked 50 breakdown (drives the slider tests):** CGPA < 7.00: 20. CGPA 7.00–7.49 with 0 backlogs: 14 (of which **6 have all five skills Verified**). CGPA ≥ 7.50 with ≥ 1 backlog: 16 (of which 11 have exactly 1 backlog, and **5 of those 11 have all five skills Verified**). Include one student with CGPA exactly 7.50 who passes and one with 7.49 who fails (boundary test).

**Skill-blocked 78 by blocker set (the single-skill cut-set):**

| Blocker set | Total | Degree | Poly |
|---|---|---|---|
| SQL only | **41** | 32 | 9 |
| Docker only | **23** | 21 | 2 |
| Git only | 4 | 4 | 0 |
| REST only / DSA only | 0 / 0 | 0 | 0 |
| Docker + Git | 2 | 2 | 0 |
| Multi-blocked (SQL+Docker 5, SQL+Git 1, SQL+Docker+Git 2) | 8 | 7 | 1 |

**Single-skill Unlock Count `U(s)`** (students who pass academics and are blocked solely because `s` is not Verified): SQL **41**, Docker **23**, Git 4, REST 0, DSA 0. The UI ranks them as "SQL alone blocks 41 students; Docker alone blocks 23".

**Plans** (cost = enrolled × hours; "+N" is the **p50 Bounded Estimate** = Σ over target students of `unlock × α × β`, rounded per group):

| Plan | Targets (blockers ⊆) | Potential (D/P) | α participation | β verification-pass | α·β | Unlocked p50 | New eligible (D/P) | Total eligible | Hours | h per newly eligible |
|---|---|---|---|---|---|---|---|---|---|---|
| Baseline | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 112 (96/16) | 0 | n/a |
| **A: SQL sprint (2 wks)** | {SQL} | 41 (32/9) | 0.95 | 0.975 | 0.926 | **+38** | 30 / 8 | 150 (126/24) | 41×10 = 410 | 10.8 |
| **B: Docker + Git bootcamp** | {Docker, Git} | 29 (27/2) | 0.95 | 0.98 | 0.931 | **+27** | 25 / 2 | 139 (121/18) | 29×16 = 464 | 17.2 |
| **C: Combined (SQL+Docker+Git)** | {SQL, Docker, Git} | 78 (66/12) | 0.86 | 0.87 | 0.748 | **+58** | 49 / 9 | 170 (145/25) | 78×18 = 1,404 | 24.2 |
| Generic Backend webinar (comparison only) | all 240, untargeted | n/a | n/a | n/a | n/a | **+9** | n/a | 121 | 240×2 = 480 | 53.3 |
| **B′ (B + Polytechnic SQL clinic with NSQF mentor co-sign)** | B ∪ poly SQL-only | 29 + 9 | as A/B | n/a | n/a | **+35** | 25 / 10 | 147 (121/26) | 464 + 90 = 554 | 15.8 |

Plan C has a *lower* α·β than A and B on purpose: a heavier workload lowers completion. That is why C (+58) can be less than A + B (+65) even though C's targets are a superset. The UI states this in the assumptions drawer ("Combined load lowers completion").

**Per-student realisation:** each target student has a seeded, plan-specific `propensity ∈ [0,1)`. In each (plan, group), the unlocked set is the top `round(n × α × β)` by propensity. Changing α or β sliders therefore grows or shrinks the set **monotonically**, and particles flip one at a time (visually smooth). p25/p75 bands come from deterministic perturbation (`α−0.05, β−0.03` and `α+0.03, β+0.015`, capped at 1). Tests assert `p25 ≤ p50 ≤ p75 ≤ potential`.

**Fairness (4/5ths rule).** Selection rate `SR_g = eligible_g / cohort_g`; Impact Ratio `IR_g = SR_g / max_k SR_k`; flag if `IR < 0.80`. Show sample sizes (`n=200` and `n=40`) and the caveat that IR < 0.80 is a **mandatory human-review trigger, not a legal verdict**.

| Scenario | Degree SR | Poly SR | Pathway IR | Result |
|---|---|---|---|---|
| Baseline | 96/200 = 48.0% | 16/40 = 40.0% | 0.83 | pass |
| A | 126/200 = 63.0% | 24/40 = 60.0% | 0.95 | pass |
| **B** | 121/200 = 60.5% | 18/40 = 45.0% | **0.74** | **FAIL** |
| **C** | 145/200 = 72.5% | 25/40 = 62.5% | **0.86** | **pass** |
| B′ | 121/200 = 60.5% | 26/40 = 65.0% | 0.93 | pass |

Other groups (Department among degree departments, Gender) must **pass in every scenario**, so that only the Degree-vs-Polytechnic check fails and only in Plan B. Plan B's callout: "Plan B widens the polytechnic gap: SQL is the polytechnic bottleneck, and B doesn't touch it." The "Apply suggested fix" button applies **B′** and the ratio animates 0.74 → 0.93.

**Policy-control assertions** (live recompute; tests assert all):

| Change | Eligible |
|---|---|
| Default | 112 |
| Requirement SQL toggled off | 153 (112+41) |
| Requirement Docker off | 135 (112+23) |
| Requirement Git off | 116 (112+4) |
| Min verified skills = 4 of 5 | 180 (112+41+23+4) |
| CGPA cutoff 7.00 | 118 (+6) |
| Backlog allowance 1 | 117 (+5) |
| CGPA 7.50 passes, 7.49 fails | boundary test |

**Frozen snapshot rule.** The Wind Tunnel always simulates against immutable snapshot **S0 (rule v1.3, 01 Dec 2026)** so the fixture numbers hold even after live changes (for example Ananya verifying SQL). Show a chip: `Live cohort: 113 eligible (+1 since snapshot) · Re-snapshot`. Re-snapshot recomputes the whole tunnel from live data (numbers change; label "Live data"). Shift+R restores S0.

### 7.5 Personas
- **Student default: Ananya Kulkarni.** Computer Engineering, CGPA 8.1, 0 backlogs; target roles Backend Engineer and Data Analyst. She is in the **SQL-only 41** for Kestrel. Her SQL skill is `EVIDENCE_LINKED` (GitHub repo `ananya-k/inventory-api` with SQL migrations). Kestrel result: Not eligible, failed code `REQ_SQL_VERIFIED`, with frozen inputs `CGPA 8.1 (pass) · SQL: Evidence-linked (failed: REQ_SQL_VERIFIED)`. Backend Engineer readiness at reset: **64**. After verifying SQL it must be ≥ 70.
- **Student alternate: Priya Deshmukh.** Polytechnic Electronics, in the poly **SQL-only 9**. Her proof is a lab-report/deployed-project artefact (non-repo, NSQF Level 5). She verifies via **Artifact Viva** or **Department Mentor Co-Sign** (shows `ALT_DB_MENTOR_VERIFIED`). This proves non-repo parity. Student persona dropdown offers Ananya and Priya.
- **Officer: Prof. Rajesh Naik**, T&P Head.
- **Recruiter: Meera Iyer**, Talent Acquisition, fictional company **Kestrel Systems**.

### 7.6 Drives (6, all evaluated by the *same* engine; counts are computed, never hardcoded, except Kestrel)
| Company | Role | Key requirements |
|---|---|---|
| Kestrel Systems | SDE Trainee | fixture above |
| Northwind Labs | Data Analyst | CGPA ≥ 7.0, backlogs ≤ 1, SQL, Python, Statistics |
| Orbitly | Backend Engineer | CGPA ≥ 7.0, Python, FastAPI, SQL, REST APIs, Git |
| Finch & Co | SDET (FinTech) | CGPA ≥ 7.0, Testing, Java, CI/CD |
| Helix Robotics | Embedded & Controls | CGPA ≥ 6.5, Embedded C, Circuit Design, branch ∈ EXTC/Mech/Poly |
| Lumen Analytics | Analytics Engineer | CGPA ≥ 7.5, SQL, Python, Pandas, Power BI/Tableau |

Ananya must see: now eligible for **Finch & Co** only. After SQL Verified → eligible for **Kestrel, Orbitly, Finch** (3). Northwind stays Not eligible (Statistics not Verified; counterfactual says so). Lumen stays Not eligible (Power BI/Tableau). Helix Not eligible (branch rule).

### 7.7 Other datasets (all typed, consistent)
- **Policy versions v1.0 → v1.3** for Kestrel (real-looking JSON rule ASTs; format below). v1.0: CGPA 7.0, backlogs ≤ 1, DSA/SQL/REST/Git. v1.1: add Docker. v1.2: CGPA 7.0 → 7.5. v1.3: backlogs ≤ 1 → 0, add SQL mentor-attestation alternative. "Test against cohort" shows computed eligible counts per version, and v1.3 = 112.
  ```json
  { "rule_id":"drv_kestrel_2027_sde","version":4,"label":"v1.3","approved_by":"usr_tpo_01",
    "all_of":[
      {"field":"academics.cgpa","op":">=","value":7.5,"code":"MIN_CGPA_7_5"},
      {"field":"academics.active_backlogs","op":"==","value":0,"code":"ZERO_ACTIVE_BACKLOGS"},
      {"skill":"esco:dsa","min_state":"Verified","min_confidence":0.7,"code":"REQ_DSA_VERIFIED"},
      {"any_of":[
        {"skill":"esco:sql","min_state":"Verified","min_confidence":0.7,"code":"REQ_SQL_VERIFIED"},
        {"mentor_attestation_skill":"esco:database-design","code":"ALT_DB_MENTOR_VERIFIED"}]},
      {"skill":"esco:rest-apis","min_state":"Verified","min_confidence":0.7,"code":"REQ_REST_VERIFIED"},
      {"skill":"esco:git","min_state":"Verified","min_confidence":0.7,"code":"REQ_GIT_VERIFIED"},
      {"skill":"esco:docker","min_state":"Verified","min_confidence":0.7,"code":"REQ_DOCKER_VERIFIED"}]}
  ```
- **Audit ledger: 48 events** with real SHA-256, see 8.5.
- Notifications (~12), appeals (~6 in the officer queue; Ananya has none until she raises one), mock-drive question bank (48 aptitude questions, 12 per topic, plus 2 coding problems and a role-interview bank of 6), learning-task template catalogue (~16 tasks with target skills, gap type, hours, proof artefact type, rubric, "officer-approved template" source), recruiter-visible candidate subset, calendar events (section 11.2), JD sample set.
- **Recruiter scope:** of the 112 Kestrel-eligible students, **91** have granted `RECRUITER_DISCOVERY` consent and are officer-approved for Kestrel; 21 are invisible to Meera. If Ananya becomes eligible and consented, she appears live in Meera's results; revoking consent removes her live.
- **Demand data (curated demo JD set, labelled honestly):** "Based on 24 curated/partner JDs, Sep–Dec 2026". Skill demand shares are hardcoded (for example SQL 80%, Git 79%, DSA 67%, REST 63%, Docker 54%, with a Docker trend 22% in Sep → 46% in Dec). **Supply is computed from the cohort, never hardcoded.** Flag a gap when `demand − verified supply ≥ 10 pp` and `sample ≥ 20`. Flag "rising" from trend, with sample size and time window displayed.

### 7.8 Unit tests (`src/engine/__tests__/fixtures.test.ts`, run by `npm run test:sim`)
Assert: cohort composition; the 112/96/16 split; the 50/78 buckets and sub-splits; `U(s)` = 41/23/4/0/0; plans A/B/C totals and D/P splits; fairness IR 0.83/0.95/0.74/0.86/0.93 and pass/fail; all other groups pass; every policy-control assertion in 7.4; SKILL invariant (cannot set VERIFIED without a VerificationEvent); Ananya and Priya blocker facts and flips; ledger verify = true and tamper-at-k → first invalid index = k; credential verify true/false; dataset determinism; `p25 ≤ p50 ≤ p75`. **Print a human-readable fixtures table in the terminal** so the user can eyeball it.

---

## 8. SIMULATION ENGINES (pure TypeScript, no React, instant on slider drag)

8.1 **Policy evaluator.** Evaluate a JSON rule AST against a student snapshot → `{ eligible, reasonCodes[], failedClauses[], inputSnapshot, ruleVersion, counterfactual }`. `counterfactual` is the **minimal diff** ("If your SQL skill reaches Verified (min confidence 0.70), you become eligible for Kestrel Systems before the deadline"). LLM text is never involved in the outcome.

8.2 **Cut-set.** For each skill `s`, compute `U(s)`. Also compute blocker sets per student. Rank by `U(s)`.

8.3 **Plans.** Implement exactly as in 7.4: potential set → per-group top-k by seeded propensity with `k = round(n·α·β)`. Return bands, costs, deltas and the new eligibility vector (so the canvas can animate individual students).

8.4 **Fairness.** Generic over groups (Pathway, Department, Gender). Returns SR, IR, n, pass/fail, and a suggested-fix engine: if a group fails, propose a plan variant (B′) by adding the targeted intervention for the failing group's top blocker, then re-evaluate.

8.5 **Hash chain.**
`hash_n = SHA256( hash_{n-1} ‖ tenant_id ‖ actor_id ‖ action ‖ canonical_json(payload) ‖ created_at )`, genesis `hash_0 = '0'×64`. `canonical_json` = sorted keys, no whitespace. Computed with `@noble/hashes` (sync) at seed time. `verifyChain()` recomputes from the stored payloads. **Tamper demo:** mutate payload at index k (for example an appeal decision "Upheld" → "Granted") **in memory**, so verification truly fails at k: blocks before k turn green, block k red, blocks after k grey "unverifiable". "Restore" undoes it.

8.6 **Credentials.** Build a W3C VC JSON-LD (Open Badges 3.0 style: `@context` includes `https://www.w3.org/ns/credentials/v2` and the OB 3.0 context URL as strings only, no fetches; `type: ["VerifiableCredential","OpenBadgeCredential"]`) with issuer `did:web:vppcoe.axiom.demo` (demo), subject Ananya or Priya, the verified skills, and the verification method. Sign the canonicalised JSON with **real Ed25519** using `@noble/curves` and a **demo keypair** (label "DEMO KEY"). Proof is a `DataIntegrityProof`, `eddsa-jcs-2022`-*style* (state "simplified canonicalisation" in a tooltip). "Verify signature" runs real `verify()`. A "Tamper with credential" toggle flips a character so verification fails.

8.7 **Readiness.** `readiness = 100 × Σ(w_s · credit(state, conf)) / Σ w_s` over the target role's skills (required w=2, preferred w=1). Credits: Verified = `0.6 + 0.4·conf`, Evidence-linked 0.45, Expired 0.5, Observed 0.2, Claimed 0.1. Tune Ananya so Backend Engineer = 64 at reset. The breakdown is always visible.

8.8 **Gap diagnosis** (student · role · institution). Student vector from verified states; role vector from the role profile; institution vector = cohort verified coverage %. Output 3-way classification per skill (6.3), ranked by impact (required weight × distance).

8.9 **Scheduler.** A small genuine constraint solver in TS (backtracking with min-moves objective) over events, slots, room/lab capacity, overlapping cohorts and exam-window blackouts. Produces a clash-free layout deterministically. Labelled "OR-Tools CP-SAT (simulated in prototype)".

8.10 **Fake latency helpers.** `simulateStream(lines[], {min,max})` for log streaming, `simulateProgress(durationMs)` for bars. All driven by timers that are cancellable (important for the Guided Demo).

---

## 9. APP-WIDE SYSTEMS

### 9.1 Global
- **Cmd/Ctrl+K palette** (cmdk, glass): navigate pages and personas, run actions ("Open Wind Tunnel", "Verify SQL", "Start guided demo", "Reset demo"), jump to students and drives.
- **Toasts** (sonner, restyled): hairline border, mono id, orange progress hairline.
- **Custom cursor:** small ring that follows via rAF + lerp, hidden on touch. It **never replaces the native cursor over text inputs**; it only adds the ring and enlarges over interactive targets.
- **Page-transition curtain:** an orange hairline wipe plus dark curtain between landing, app, architecture and impact. It triggers *before* `router.push` (do **not** rely on AnimatePresence exit of Next pages).
- **Scroll progress** indicator (thin orange line) on landing, architecture and impact.
- **Shortcuts:** `Cmd/Ctrl+K` palette; `Shift+R` reset demo; `?` shortcuts sheet; `G` then `S/O/R` switch persona; ApprovalGate `A/E/R/O`. Shortcuts must **not fire while typing in inputs**.
- **404:** on-brand ("This route failed verification.") with a hash-chain broken-link animation.

### 9.2 /app architecture
`/app` is **one client page**. Persona and section live in Zustand and are mirrored to the URL **hash** (`#student/passport`, `#officer/wind-tunnel`) so deep links from the landing page work and shared-element transitions (list → detail) stay possible. **Do not use Lenis here.** Inner panels use native scroll with `data-lenis-prevent` on any scroll container that could sit under Lenis. Section changes use fade-through (opacity plus 8 px translate, blur-to-sharp), detail sheets use shared-axis.

**Shell:** collapsible left sidebar (icons plus labels, glide-active pill via `layoutId`), top bar with search (opens Cmd+K), notifications popover, tenant switcher chip `VPPCOE&VA · Batch 2027`, floating top-centre **persona pill** (Student · T&P Officer · Recruiter) with a glide indicator, and the "Prototype · simulated data" chip. Every screen has designed empty, loading (skeleton), error and **denied-access** states (for example recruiter trying to open an unapproved cohort shows a "Not in your grant" state).

**Shared live state (important):** one canonical store feeds all personas. Verifying SQL as Ananya updates her Drives, the officer's "+1 since snapshot" chip, the recruiter's search results, the ledger and notifications, instantly.

---

## 10. ROUTE "/" , LANDING (scroll story, 8 sections, each a distinct composition)

Use Lenis + GSAP ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`; `gsap.ticker.add(t => lenis.raf(t*1000))`; `gsap.ticker.lagSmoothing(0)`). Floating dock nav at the bottom with a gliding active pill and section anchors. Scroll progress at top. Marquee of fictional wordmarks (the six drive companies as custom SVG wordmarks, plus mono tech chips: Next.js, FastAPI, PostgreSQL RLS, Redis, OR-Tools, tree-sitter, Ed25519, W3C VC).

1. **Hero (100svh).** Left-aligned headline `Placement, *proven.*` (serif italic on "proven" only), word-by-word blur-to-sharp reveal. Eyebrow with flip-words: `Evidence over {claims · PDFs · spreadsheets · guesswork}`. Sub: "AXIOM turns what students claim into what they can demonstrate, then shows your T&P cell the exact skill standing between 240 students and the drive." CTAs: **Launch live demo** (border-beam, magnetic) and **Watch the story** (scrolls). Bottom-left credibility strip in mono: `Quasar 5.0 · EdTech · VPPCOE&VA`. Right side (bleeding off-canvas): **R3F "proof lattice"**: a layered lattice of about 180 instanced nodes with thin edges; a ring of 12 glowing nodes linked as a hash chain with a pulse travelling around it; pointer-reactive parallax (lerped); a single warm point light; faint orange rays behind. DPR cap 1.5, `frameloop="demand"` when offscreen. Lazy-mounted after idle with a fade-in. **CSS/SVG fallback** (static lattice with dashed-stroke animation) for no-WebGL, reduced-motion, or low-end devices. LCP element is the static headline, not the canvas.
2. **The problem.** Sticky left title; right column reveals the five pain points one by one along a **tracing beam** (scroll-linked SVG path). Items (from the deck): skills claimed, not proven; students can't see their gaps; readiness tested too late; eligibility rules unclear; hiring operations scattered. After the 5th, a "claim" line `Proficient in SQL` **glitch-resolves** (scramble/decode) into a **Verified badge** (`SQL · Verified · 0.86`) with a ring-pulse stamp. This is the pivot to the solution.
3. **PROVE → DIAGNOSE → REHEARSE → EXECUTE (pinned, about 400vh).** A ring diagram on the left advances per scroll step (progress arc plus node highlight). The right swaps a product mock per step with a clip-path wipe: Evidence cards → Gap radar → Mock-drive timeline → Recruiter shortlist. At the end a **returning path draws** with the label "Results update student readiness". Under 1024 px: no pin; stack as a vertical story.
4. **Evidence-gated skills.** A horizontal state machine of the five states. Scroll or hover advances a sample skill ("Docker") Claimed → Observed → Evidence-linked → Verified, while the confidence band fills. A "git push" button attempts to jump straight to Verified and is **blocked** (a tick animation plus "Needs proof"). Then Expired shows the dashed-ring state.
5. **Wind Tunnel teaser.** Canvas: airflow streaklines pass through five gates (DSA, SQL, REST, Git, Docker); the SQL gate glows red where particles pile; a counter shows `240 → 112 eligible`. Clicking opens `/app#officer/wind-tunnel`.
6. **Trust and governance.** Three lanes: **AI proposes → Deterministic engines decide → Humans approve (ApprovalGate)**, with data packets flowing between lanes. Beneath, an audit-ledger animation: blocks linking, SHA-256 hashes typing in mono. **Use the real first six hashes** from the seeded ledger.
7. **Stats band** (tickers, with source labels): `56.35%` graduate employability and `32.92%` polytechnic employability (both labelled "India Skills Report 2026"), `5` skill states, `6` engines, `0` AI-code detectors used, `100%` of consequential actions audited. Do not label anything "0% bias".
8. **Final CTA and footer.** CTA to the demo. Footer: `npm_irritated`, Vasantdada Patil Pratishthan's College of Engineering & Visual Arts, `Quasar 5.0 — Hack the Space`, Prototype disclosure.

---

## 11. ROUTE "/app" , THE PRODUCT

### 11.1 STUDENT workspace (Ananya Kulkarni; Priya Deshmukh selectable)
Nav: Passport · Resume · Skill Gap · Learning Path · Mock Drive · Drives & Appeals · Privacy & Consent.

- **Evidence Passport.** Asymmetric grid of skill cards: state badge, **confidence band meter** (range plus marker), linked evidence chips (GitHub repo, certificate, mentor attestation), expiry date, ESCO/O\*NET/NSQF mono chips. Click opens a right **Sheet** with an animated verification-event timeline and an "Explain this status" `ExplainPanel`.
- **Verify now (SQL, the flagship flow).**
  1. **Consent modal** (DPDP notice): what is read, why, retention window, read-only scope `public_repo`, revocable in one click.
  2. **Repo scan** with streaming log lines (tree-sitter-style AST parse, commit coherence). Caption: *"Commit coherence only helps pick files for your questions. It never judges how the code was written."*
  3. **Contextual Repo-Mutation:** a syntax-highlighted slow query/function from her own repo; she edits (or applies the suggested optimisation) and presses "Run in isolated sandbox". Output is simulated (4 test cases streaming, CPU/mem/network limits shown, "sandbox: simulated in prototype").
  4. **Walkthrough question(s)** (2, multiple choice, tied to her repo).
  5. **Animated result:** SQL → **Verified**, confidence 0.86, expires in 180 days, with the **stamp** animation (ring pulse), a toast, ledger event written, Kestrel flips to Eligible in Drives.
- **Proof-Carrying Resume.** Elegant résumé preview in a 3D card that tilts with pointer and flips to reveal the **signed credential back**: W3C VC JSON-LD snippet (highlighted), Ed25519 signature, real QR, "Verified by VPPCOE&VA". **Verify signature** runs the real verification with a check morph. **Copy verification link** has a check-morph micro-interaction. Claimed skills are visibly separated from verified.
- **Three-way Skill Gap.** Radar/polar chart (Student vs Role vs Institution) with smooth point-interpolated morph between target roles. Missing skills as chips ranked by impact, each labelled Skill Gap / Evidence Gap / Recency Gap. Click a chip → generates a **Learning Path**.
- **Learning Path.** Timeline of proof-producing task cards (target skills, "why this task was chosen", estimated hours, concrete instructions, rubric, required proof artefact). Drag to reorder (`dnd-kit`), progress rings. Submitting proof creates an `EvidenceItem`, moves state, recalculates eligibility and unlocks a Mock retake with before/after delta. "Watched" never produces Verified.
- **Mock Drive** (three rounds, a stepper): R1 Aptitude (quick mode 5 Qs with note "full drive: 30 stratified questions, unique set per student"), R2 Machine Test (2 coding problems at 10 marks each, partial test-case scoring, highlighted code, simulated sandbox), R3 Role and Artifact Interview (role bank plus 2–3 walkthrough questions anchored to her repo). Countdown ring per round. **Report:** per-round scores, topic heatmap, exact lost-marks rubric table, "Weak in SQL optimisation and window functions", links into the Learning Path, a **Question Appeal** button (logs to the officer queue), and a readiness delta that **animates into the global gauge**.
- **Drives and Appeals.** List of the six drives with Eligible / Not eligible. Click opens a **drawer**: reason codes, exact rule version (`rule_v4 · v1.3`), frozen input snapshot, a **Counterfactual** block ("If your SQL skill reaches Verified, you become eligible") with **Close Gap Now** and **Raise appeal**. Appeal form (attach ERP transcript, mentor proof or exception rationale) → status tracker Submitted → Under review → Decision (shows one of the four outcomes).
- **Privacy and Consent center.** A toggle per data source and scope (`GITHUB_READ`, `RECRUITER_DISCOVERY`, `ALUMNI_AGGREGATE`). **Revocation cascade animation:** revoking GitHub dims dependent skills, shows a flag, and re-states them (downgrading those without independent surviving evidence), writes a DPDP revocation event, and updates recruiter views immediately. A student-visible **access log** lists recruiter views. An **Under-18 safeguard mode** toggle shows the parental-consent gate and states that behavioural tracking is hard-disabled.

### 11.2 T&P OFFICER workspace (Prof. Rajesh Naik)
Nav: Cohort · **Wind Tunnel** · Policy Studio · ApprovalGate · Drive Calendar · Demand (JD Profiler) · Mock Setup · Governance · Reports.

- **Cohort dashboard.** KPI row with tickers (Verified Skill Coverage, Skill-Gap Closure Rate, Shortlist-to-Offer Ratio, Time-to-Shortlist; these use the **Unified Metric Dictionary** definitions with a "definition" popover). **Skill heatmap** (departments × skills, smooth hover tooltips, legend scrubber). Clicking a weak cell drills into the affected student list and shows a **"Simulate intervention in Wind Tunnel"** button. Readiness histogram. **Early-warning list** labelled "Support signals · internal only · officer-reviewed · never an exclusion", showing top contributing factors, estimate bands (p25/p50/p75, labelled estimates from a transparent heuristic baseline), and actions Confirm Support Plan / Dismiss / Override with Reason. Protected attributes never feed it. An **Industry skill-gap alert** (section 7.7) with sample size and time window.
- **CUT-SET PLACEMENT WIND TUNNEL (the hero; spend the most polish here).**
  - **Layout at 1440:** top bar with drive selector (six drives) plus the snapshot chip. Beneath: a **full-width canvas stage** (about 380–460 px tall). Beneath that, a bento of controls, results and comparisons.
  - **Stage (Canvas 2D, one rAF loop, typed arrays, DPR ≤ 2, paused offscreen, deterministic):** 240 student particles stream left → right through an **Academic gate** (CGPA/backlog) and then **requirement gates** (DSA, SQL, REST APIs, Git, Docker), ending in an **Eligible collector** with a ticking odometer. Ambient airflow streaks run underneath. Polytechnic students render as hollow rings so fairness is visible at a glance. Students failing the academic gate stop in a muted grey pile labelled "outside skill plans". Students blocked by a skill pile at the **first failing skill gate** on precomputed slot grids, spring-bounce, jitter and **glow red**. Passing students continue to the collector. Hover a particle for a tooltip (id, blockers); click a gate to isolate that gate's blocked cohort and open a list panel.
  - **Re-running** (any control change) **never restarts the scene**: each particle tweens to its new state. Unlocked students flip red → orange, spring out of their pile and flow to the collector with a short trail while the counter ticks. This is the "wow" moment.
  - **Controls:** (a) requirement toggles per rule; (b) sliders: CGPA cutoff (6.0–9.0, step 0.05), backlog allowance (0–2), min verified skills (3–5 of 5); (c) intervention plans A, B, C (plus B′ once the fix is applied, plus the Generic webinar comparison); (d) assumptions drawer with α and β sliders and the three-layer readout **Measured Baseline / User Assumptions / Bounded Estimate (p25–p75)** and the disclaimer.
  - **Results rail:** big eligible odometer with delta chip (`112 → 150`), **single-skill cut-set ranking** bars (SQL 41 · Docker 23 · Git 4 · REST 0 · DSA 0, animated), cost and hours with hours per newly eligible, **plan comparison chart** (grouped bars of eligible gain with p25–p75 whiskers) and a second panel of **fairness impact-ratio bars** with the 0.80 threshold line. **Fairness table** with group, n, selected, SR, IR, pass/fail. **Plan B visibly fails** (IR 0.74) with a red/amber callout and the **Apply suggested fix** button (B′). Plan C passes (0.86).
  - **Send plan for approval** opens a summary modal (plan, rule version, snapshot id, assumptions, fairness result). It creates a `PENDING_REVIEW` proposal in ApprovalGate, writes a ledger event, and toasts with a link. If fairness fails, sending requires a documented **fairness review note** (IR < 0.80 is a human-review trigger, not an automatic block). On approval, the system "dispatches" micro-proof learning tasks to the targeted students, schedules a follow-up Mock Drive and logs the baseline for before-vs-after (visible in the student's Learning Path).
- **Policy Studio.** Visual rule builder: block cards joined by AND/OR with drag-to-reorder (`dnd-kit`), a live **JSON rule-AST** preview beside it with syntax highlighting, **version history timeline v1.0 → v1.3** with a diff view, and **Test against cohort** that animates the eligibility count change. Publishing creates an immutable `version + 1`. Prior evaluations are never overwritten.
- **ApprovalGate queue.** Inbox of AI proposals (learning-task suggestions, parsed recruiter email slots, early-support drafts, Wind Tunnel plans, AI-drafted interview questions). Each shows source agent, model/version, confidence and what it changes. **Approve / Edit / Override (reason) / Reject** with shortcuts `A / E / O / R`, satisfying exit animations, and a ledger event per action. Rejected items are retained in a collapsed "Rejected, retained in ledger" list.
- **Drive Calendar.** Week/month views. Drag a drive onto a slot; **conflicts** highlight red with an explanation (overlapping cohort, lab capacity, exam window). Seed **3 deliberate conflicts** (Kestrel online test vs Lumen PPT for the same CE cohort; Lab-3 double-booked; a drive on a university exam day). **Optimize schedule** runs the real solver (8.9) and **animates events rearranging** into a clash-free layout. Tab **Outreach & Slot Parser:** paste a recruiter email → streamed extraction of dates, stages, branches and rooms → a `PENDING_CONFIRMATION` allocation proposal → officer confirm → calendar locks and notifications fire. A bulk-invite template with merge variables (`{{company_name}}`, `{{college_brochure_link}}`, `{{cohort_verified_summary}}`), a preview and delivery states (queued → sent → delivered → bounced → replied), all simulated.
- **Demand (JD Profiler).** Paste a JD → streamed extraction → highlighted **source spans** with confidence, editable skill chips mapped to the taxonomy, required vs preferred. Prompt-injection sanitiser note shown. Officer confirms before it is saved.
- **Mock Setup.** Question bank table (topic, difficulty, version). **AI-drafted questions appear in `DRAFT`** and cannot reach student mocks until the officer approves and publishes a new blueprint version (version bump animates). Cohort mock analytics and the Question Appeal queue.
- **Governance (trust console).**
  - **Audit Ledger:** SHA-256 hash-chained events rendered as linked blocks. **Verify chain** animates a sweep turning blocks green (about 50 ms stagger). **Tamper** demo breaks the chain at the exact block (red) with downstream blocks greyed. **Restore** repairs.
  - **RLS Cross-Tenant Leak Probe:** "Run probe" streams five attempts (direct API read, search query, file URL fetch, export, ledger read) using Tenant A credentials against Tenant B UUIDs, each ending `0 rows / 403 Forbidden`.
  - Consent vault stats and fairness-monitor history.
- **Reports.** One-click NAAC (Criterion 5) / NIRF (Graduation Outcomes) export: simulated generation progress → polished success state with a "Download" that produces nothing real. A stamp reads "Prototype export · synthetic data". Include a metric-definition footer and scope filters.

### 11.3 RECRUITER workspace (Meera Iyer, Kestrel Systems)
Nav: Candidates · Shortlist · Schedule & Offers · Role Intake.

- **Scoped candidate search.** Filters for **Verified** skills, recency, drive eligibility. Result cards show **Match Reason Codes** (`MATCH_VERIFIED_SQL`, `PASSED_BACKEND_MOCK_82`; **no secret scores**), evidence chips (method: Mutation Pass / Mock Rubric / Mentor Sign-off), a **scope & consent** badge, and clearly separated Claimed-only skills. "Why this candidate?" opens an `ExplainPanel` with an animated breakdown bar. Sorting is only by explicit user-selected criteria (verified required-skill count, verification recency). Protected attributes are never shown. Each search or view writes an access-log and audit event (visible in the student's privacy log). Open an Evidence Drawer plus the 1-click Proof-Carrying Resume QR verification.
- **Shortlist board** (kanban: Suggested → Shortlisted → Interview → Offer). Drag-and-drop with layout animations; each card shows officer-approval status (`Pending officer approval` / `Approved`). Moving a card to Shortlisted creates an ApprovalGate item. Seed: 6 / 4 / 3 / 1.
- **Schedule & Offers.** Interview schedule view and offer tracker with simple timeline visuals. Offers feed the Shortlist-to-Offer Ratio.
- **Role Intake.** The JD Profiler component, reused.

---

## 12. ROUTE "/architecture"
Rebuild the deck's Technical Approach as an interactive, animated schematic (SVG, curved connectors with flowing dashes and travelling packets).

- **Left, Data Sources and Inputs:** Student Evidence (GitHub, uploads, certificates); Mentor Attestations; Job Descriptions (recruiter roles, JD docs, email); Skill Taxonomies (ESCO, O\*NET, NSQF); Institution Policies (eligibility rules, rubrics, quotas); Cohort & Tenant Data (profiles, consent, roles); Calendar & Email (optional). Caption: "Data is gathered and sent for intake and verification. All inputs are consent-checked, tenant-scoped and stored as canonical records."
- **Centre, AXIOM CORE · PLACEMENT OPERATING SYSTEM, six engines:**
  1. **Evidence Passport:** Evidence Intake, Consent & Access Grants (revocable, cascade on revoke), Contextual Verification (walkthrough, code mutation, viva), 5-State Skill Lifecycle, Proof-Carrying Resume (Ed25519-signed W3C VC).
  2. **Demand & Gap Engine:** JD Profiling Agent, Taxonomy Mapping, Demand Analysis, Three-Way Gap Diagnosis, Learning Path Planner, Readiness Update.
  3. **Assessment Engine:** Mock-Drive Setup, Practical Viva / Mutation (isolated code execution), Scoring & Reports.
  4. **Policy & Wind Tunnel:** Policy-as-Code (versioned JSON rule AST), Eligibility Evaluation (deterministic, explainable), Counterfactual Explanation, Cut-Set Wind Tunnel, Decision Outputs (Eligible / Not eligible, reason codes, counterfactual, appeal path), Appeals & Overrides (human-reviewed, logged).
  5. **Placement Orchestrator:** Recruiter Communication, Candidate Search (scoped, evidence-backed), Shortlist & ApprovalGate, Interview Scheduling (OR-Tools CP-SAT, no clashes), Offers & Outcomes (fed back to readiness).
  6. **Trust & Intelligence:** Tenant Isolation (PostgreSQL RLS), Audit Ledger (SHA-256 hash chain), Fairness Checks (cohort-level), Early-Support Review (internal, officer-reviewed).
- **Flow captions on the connectors:** "The verified skills are sent to the demand layer" · "Readiness gaps shape mock-drive design" · "Based on the assessment results, evaluate policy and simulate" · "The Wind Tunnel shows which rule changes affect which students" · "The entire result from each layer is logged and sent for human approval".
- **Right, Outputs:** Student Workspace, T&P Officer Console, Recruiter Workspace, Reports & Exports (PDF / CSV / accreditation). Then **Human Validation** (T&P Officers · Assessors · Mentors: review, verify, approve) and **External Systems** (GitHub · Email · Calendar; ESCO / O\*NET / NSQF feeds).
- **Bottom:** Tech Stack (Frontend Next.js / TypeScript; Backend FastAPI · Pydantic · SQLAlchemy; AI Agents bounded LLM tasks + ApprovalGate + **LangGraph** (not LangChain); Analysis tree-sitter; Scheduling Google OR-Tools CP-SAT; Database PostgreSQL + Row-Level Security; Queue Redis + RQ workers; Trust Ed25519 · W3C VC · SHA-256). Reference Databases (taxonomies, company & role records, question bank & rubrics, learning resource catalogue, versioned policies & models, historical placement outcomes). Data Storage & Processing (PostgreSQL + RLS, object storage, Redis + RQ queue, signed credentials, audit ledger). Banner: "Every consequential action is written to a SHA-256 hash-chained audit ledger. AI only proposes; authorized people approve."
- **Behaviours:** hover an engine highlights it and dims the rest. Click opens a detail panel (inputs, outputs, tech used, **human-control point**). A **Show data flow** toggle runs a sequenced animation across the pipeline (Sources → 1 → 2 → 3 → 4 → 5 → 6 → Outputs → Human Validation). Include a link in each engine's panel to the matching live screen in /app.

---

## 13. ROUTE "/impact"
Animated KPI dashboard (all prototype figures labelled "synthetic baseline / projected"; never claim guaranteed outcomes).

- **Audiences (4):** Students (dynamic Skill Passport, 1-click W3C VC résumé, 3-way gap roadmap, appeals), T&P Officers (pre-season Wind Tunnel rehearsal, clash-free drives, 1-click NAAC/NIRF), Recruiters (officer-approved verified-skill search with explicit Match Reason Codes, zero secret scores), Institutions (Unified Metric Dictionary, 4/5ths fairness monitoring, RLS isolation).
- **Key outcomes:** **Polytechnic parity focus** ("32.92% polytechnic employability baseline, India Skills Report 2026; bridged via NSQF Artifact Viva plus Mentor Co-Sign"), **Cut-Set ROI** (use the fixture: Plan A 10.8 h per newly eligible vs Generic webinar 53.3 h), **0 AI-code detectors used** (live repo-mutation and walkthroughs instead), **100% of consequential actions audited** (SHA-256 chain).
- **Social / Economic / Environmental** panels (equity, fairness and DPDP under-18 guard; targeted training ROI and admin efficiency; paperless W3C credentials and virtualised pre-screening).
- **Scalability roadmap** as a morphing timeline: College Pilot (single-college rollout at VPPCOE, zero static PDF migration) → University (hierarchical roles, consolidated cross-college KPIs) → Multi-College (PostgreSQL RLS isolation, per-tenant keys, leak tests).
- **Unified Metric Dictionary** metrics with before/after chart animations (Verified Skill Coverage, Skill-Gap Closure Rate, Shortlist-to-Offer Ratio, Time-to-Shortlist, Recruiter Engagement Score). Show the formula popover for each. Also include the Business Model strip (value proposition; revenue: institution SaaS by student band/tier, onboarding and integrations, premium analytics, recruiter plans with strictly no pay-to-rank) and the USPs: Evidence-gated, Closed loop, Appealable rules, Wind Tunnel.

---

## 14. GUIDED DEMO MODE (important for judges)

A "Guided demo" button (landing hero, app shell and palette) launches a ~2-minute tour. Architecture:

- A **state machine** of step objects `{ id, persona, section, target: '[data-tour="…"]', caption, durationMs, run() }`. `run()` calls **store actions directly** (never synthetic DOM clicks), so it cannot break on layout changes.
- **Spotlight cutout** via an SVG mask computed from `getBoundingClientRect` plus `ResizeObserver`. If the target is not found within 1.5 s, skip the highlight and show the caption centred.
- **Caption card** (glass) with step title, one line of copy, and a slim **progress indicator** (segments per step). `Esc` pauses; a second `Esc` exits. Space toggles pause. **Any user interaction mid-tour pauses** the tour and shows a chip "Resume tour · Exit". All timers are cancellable. Exiting leaves the app in a valid state.
- Every interactive target gets a stable `data-tour` attribute.

| # | Time | Persona / screen | Action and caption |
|---|---|---|---|
| 1 | 0:00 | Student / Passport | Spotlight the SQL card (Evidence-linked). "Pushing code earns Evidence-linked. Never Verified." |
| 2 | 0:10 | Student / Verify now | Auto-play: consent → scan → mutation → stamp **Verified 0.86**. "Proof of understanding, not an AI-detector score." |
| 3 | 0:30 | Student / Drives | Kestrel flips Not eligible → **Eligible**. "Rule v1.3. Reason codes. Reproducible." |
| 4 | 0:40 | Officer / Cohort | Highlight the SQL column plus Industry gap alert. "Where is the batch weak, and why?" |
| 5 | 0:50 | Officer / Wind Tunnel | Select Kestrel; particles flow; cut-set ranking animates. "SQL alone blocks 41 students." |
| 6 | 1:02 | Officer / Wind Tunnel | Run Plan A, then Plan B. Plan B **fails** fairness (0.74). Apply Plan C, which **passes** (0.86). "Simulate before you intervene, and check fairness first." |
| 7 | 1:20 | Officer / ApprovalGate | Send Plan C for approval, then approve it with the `A` key animation. "AI proposes. Humans decide." |
| 8 | 1:30 | Officer / Governance | Verify chain (green), tamper (red at one block), restore. "Every decision is tamper-evident." |
| 9 | 1:42 | Recruiter / Candidates | Filter Verified SQL; Ananya appears with `MATCH_VERIFIED_SQL`. Drag her to Shortlisted: "Pending officer approval". |
| 10 | 1:52 | Student / Privacy | Revoke GitHub; the cascade dims dependent skills. "Revocable in one click." |
| 11 | 2:00 | End card | "AXIOM. Placement, proven." Buttons: Explore freely · Restart tour. |

---

## 15. PERFORMANCE AND ACCESSIBILITY BUDGETS

- LCP < 2.5 s on a mid laptop (static headline is the LCP element). CLS ≈ 0. Landing initial JS (excluding lazy 3D) < 250 kB gzip. R3F chunk loads after idle. Charts and d3-sankey are dynamically imported.
- 60 fps targets: landing scroll, Wind Tunnel (240 particles plus ambient streaks on canvas), heatmap hover, kanban drag. Profile with the Chrome Performance panel and fix any long frames. Cap DPR. Use `content-visibility:auto`. Avoid `backdrop-filter` on large moving areas. Limit SVG filters. Memoise heavy lists. Virtualise any list over about 100 rows.
- Reduced motion: full static fallbacks for every effect (no parallax, no particles motion, no tickers, no beams; state changes become opacity-only).
- Accessibility: semantic HTML, `aria-label`s on icon buttons, visible orange focus ring, full keyboard navigation (including kanban and ApprovalGate), body text contrast ≥ 4.5:1, never colour alone (pair state colour with icon or label), `aria-live` for toasts and tickers, charts get text alternatives and data tables available via a "View as table" toggle.

---

## 16. BUILD ORDER AND QA GATES (follow in order; do not stop until done)

1. **Scaffold:** project, deps, fonts, tokens, Tailwind theme, `motion.ts`, Lenis provider (scoped), layout shell, grain, cursor, toaster.
2. **Data and engines:** PRNG, cohort generation, taxonomy, ledger, credential, all section 8 engines, and the section 7.8 tests. **Gate:** `npm run test:sim` is green and prints the fixtures table.
3. **Primitives:** section 5.5 components, ExplainPanel, charts wrappers.
4. **Landing story.**
5. **/app:** Officer first (Wind Tunnel, then the rest), then Student, then Recruiter.
6. **/architecture and /impact.**
7. **Guided Demo, Cmd+K, transitions, reset, shortcuts, reduced-motion fallbacks.**
8. **Performance pass** (profile, lazy-load, fix dropped frames).
9. **QA pass:** run `npm run dev`; click through every screen and flow; run `npm run qa` (Playwright: visit all routes, assert **zero console errors/warnings**, screenshot at 1280/1440/1920). If browsers cannot be installed, fall back to manual review plus `typecheck` and `build`, and say so. Fix layout bugs. Run the full Guided Demo and interrupt it at every step to confirm it recovers. **Gate:** `npm run check` is green.
10. **Docs:** README and DECISIONS.md.

---

## 17. README AND FINAL REPLY

**README must include:** one-paragraph pitch; run instructions (`npm i`, `npm run dev`, `npm run build`, `npm run check`); folder structure; **how to edit hardcoded data and the fixture table** (and the warning that changing cohort data requires updating the fixture tests); the **centralised skill-state labels file** (`lib/labels.ts`) for renaming; keyboard shortcuts; the **5-minute presenter script** below; a "Prototype scope" section (BUILT / LIMITED / SIMULATED); Deviations; known limitations.

**5-minute presenter script (maps to the demo):**
- 0:00–0:50 Anti-vibe-coding proof: Ananya pushes code (Evidence-linked, not Verified), passes a live repo-mutation check, SQL becomes Verified with a signed credential. Switch to Priya (polytechnic): lab-report viva plus mentor co-sign, same badge credibility (NSQF parity).
- 0:50–2:05 Cohort heatmap → Wind Tunnel (the wow): 240 cohort, 112 eligible, SQL alone blocks 41. Compare Plans A, B, C with p25/p50/p75 bands. Plan B fails 4/5ths (0.74), Plan C passes (0.86).
- 2:05–3:05 Approval and eligibility flip: approve in ApprovalGate; Ananya's Kestrel flips to Eligible (rule v1.3); show an appeal.
- 3:05–4:05 Zero-clash ops and recruiter: paste a recruiter email, the scheduler proposes a slot, officer confirms; Meera filters Verified SQL and inspects reason codes and the résumé QR.
- 4:05–5:00 Live trust: withdraw GitHub consent (cascade); verify the SHA-256 chain (green) and tamper it (red); run the RLS leak probe (0 rows / 403); run the NAAC/NIRF export.

**When finished, reply with:** what was built, how to run it, the demo script, the fixture table output, deviations, and known limitations.

---

## APPENDIX A. APPROVED COPY BANK (use or sharpen; keep this voice)

- Hero: `Placement, *proven.*` / "AXIOM turns what students claim into what they can demonstrate, then shows your T&P cell the exact skill standing between 240 students and the drive."
- Problem items: "Skills are claimed, not proven." · "Students can't see their own gaps." · "Readiness is tested after hiring season starts." · "Eligibility rules live in a spreadsheet nobody can explain." · "Hiring runs across five tools and a WhatsApp group."
- Loop: PROVE "Verify what students actually know." · DIAGNOSE "Find the gap between claim, proof and demand." · REHEARSE "Take the mock drive before the real one." · EXECUTE "Shortlist, schedule, offer. One governed flow."
- Evidence: "Pushing code earns Evidence-linked. Understanding earns Verified."
- Wind Tunnel teaser: "Rehearse placement season in December, not after it."
- Trust: "AI proposes. Rules decide. People approve."
- Empty states: "Nothing waiting on you. The queue is clear." · "No evidence yet. Link a repo or upload an artefact to start."
- Blocked action: "Needs proof." · Fairness fail: "Plan B widens the polytechnic gap." · Export stamp: "Prototype export · synthetic data."
- 404: "This route failed verification."

## APPENDIX B. KNOWN PITFALLS (avoid these)

- **Lenis only on landing, architecture and impact.** Never wrap /app. Add `data-lenis-prevent` on modals and scroll panes.
- **R3F:** `dynamic(..., { ssr:false })`; never render the Canvas on the server; mount after idle; dispose geometries; provide the fallback.
- **Hydration:** no `Math.random`, `Date.now`, `new Date()` or locale-dependent formatting in render. Use `DEMO_NOW` and a fixed `Intl` locale (`en-IN`).
- **Static export:** no server features, no `next/image` optimisation dependence, no API routes. `output: 'export'`, `images.unoptimized: true`.
- **Page transitions in the App Router:** use the pre-navigation curtain, not AnimatePresence on pages.
- **`layoutId` and layout animations** inside scroll containers: wrap in `LayoutGroup`, avoid animating more than about 60 layout items at once, and use `layout="position"` where size does not change.
- **dnd-kit with motion layout:** make sure only one system owns the transform of a dragged element.
- **Canvas:** typed arrays, no per-frame allocations, cap DPR, pause via IntersectionObserver and `visibilitychange`.
- **Web Crypto** is unavailable on non-secure origins (LAN IP over http). That is why `@noble/*` is used for sync hashing and signing.
- **Fonts:** self-hosted via npm; do not use `next/font/google` (needs network at build).
- **Sonner/Radix z-index:** define one z-index scale in tokens (content < sticky < sheet < modal < palette < toast < cursor) and use it everywhere.
- **Keyboard shortcuts** must ignore events from `input`, `textarea`, `select` and `[contenteditable]`.
