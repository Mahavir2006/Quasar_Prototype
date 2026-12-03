# AXIOM — Placement Operating System

> **Placement, *proven.*** AXIOM turns what students claim into what they can demonstrate, then shows your T&P cell the exact skill standing between 240 students and the drive.

Built for **Quasar 5.0** (EdTech, PS ID 03, team `npm_irritated`, Vasantdada Patil Pratishthan's College of Engineering & Visual Arts).

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Development server (with Turbopack)
npm run dev

# Production build (static export)
npm run build

# Preview production build
npm run start

# Full CI check (typecheck + lint + tests + build)
npm run check
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout, fonts, providers
│   ├── page.tsx           # Landing page (scroll story)
│   ├── app/page.tsx       # Product shell (/app)
│   ├── architecture/      # Interactive architecture schematic
│   ├── impact/            # KPI dashboard
│   └── not-found.tsx      # 404 with hash-chain animation
├── components/
│   ├── ui/                # Primitive components (Button, Card, Badge, etc.)
│   ├── fx/                # Visual effects (Cursor, BorderBeam, ScrollProgress, etc.)
│   ├── charts/            # Custom SVG/Canvas charts (Radar, Heatmap, Sankey, etc.)
│   ├── landing/           # Landing page sections
│   ├── product/
│   │   ├── shell/         # App shell (Sidebar, TopBar, PersonaPill)
│   │   ├── student/       # Student workspace
│   │   ├── officer/       # Officer workspace (Wind Tunnel hero)
│   │   └── recruiter/     # Recruiter workspace
│   └── tour/              # Guided Demo engine
├── data/                  # Hardcoded, deterministic data
│   ├── skills.ts          # 30 skills with ESCO/O*NET/NSQF mappings
│   └── cohort.ts          # 240 students, 6 drives, policies, plans
├── engine/                # Pure TypeScript simulation engines
│   ├── policy.ts          # Policy evaluator + counterfactuals
│   ├── cutset.ts          # Single-skill unlock counts U(s)
│   ├── plans.ts           # Plan simulation with propensity
│   ├── fairness.ts        # 4/5ths rule + suggested fixes
│   ├── ledger.ts          # SHA-256 hash chain
│   ├── credentials.ts     # W3C VC + Ed25519
│   ├── readiness.ts       # Readiness = Σ(w·credit)/Σw
│   ├── gap.ts             # 3-way gap classification
│   └── scheduler.ts       # CP-SAT style scheduler
├── store/                 # Zustand state (session, student, officer, etc.)
├── lib/                   # Utilities
│   ├── motion.ts          # Animation constants
│   ├── labels.ts          # Canonical vocabulary
│   ├── prng.ts            # Deterministic Mulberry32 PRNG
│   ├── format.ts          # Formatting (DEMO_NOW frozen)
│   ├── canonical-json.ts  # Stable JSON for hashing
│   └── tokens.ts          # Design tokens (colors, spacing, z-index)
└── styles/globals.css     # Tailwind v4 @theme + base styles
```

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Open Command Palette |
| `Shift+R` | Reset Demo (restores S0 snapshot) |
| `?` | Show Shortcuts |
| `G` then `S`/`O`/`R` | Switch Persona (Student/Officer/Recruiter) |
| `A`/`E`/`R`/`O` | ApprovalGate: Approve/Edit/Reject/Override |

## 🎯 5-Minute Presenter Script

| Time | Action |
|------|--------|
| 0:00–0:50 | **Anti-vibe-coding proof**: Ananya pushes code → Evidence-linked (not Verified) → passes repo-mutation → SQL becomes Verified with signed credential. Switch to Priya (polytechnic): lab-report viva + mentor co-sign → same badge credibility (NSQF parity). |
| 0:50–2:05 | **Cohort heatmap → Wind Tunnel**: 240 cohort, 112 eligible, SQL alone blocks 41. Compare Plans A, B, C with p25/p50/p75 bands. Plan B fails 4/5ths (0.74), Plan C passes (0.86). |
| 2:05–3:05 | **Approval & eligibility flip**: Approve in ApprovalGate; Ananya's Kestrel flips to Eligible (rule v1.3); show an appeal. |
| 3:05–4:05 | **Zero-clash ops & recruiter**: Paste recruiter email → scheduler proposes slot → officer confirms; Meera filters Verified SQL and inspects reason codes + résumé QR. |
| 4:05–5:00 | **Live trust**: Withdraw GitHub consent (cascade); verify SHA-256 chain (green) → tamper (red); run RLS leak probe (0 rows / 403); run NAAC/NIRF export. |

## 🔧 Editing Hardcoded Data

All data lives in `src/data/*.ts` and is **deterministically generated** from a seeded PRNG (`AXIOM-2027`).

1. **Skills taxonomy**: Edit `src/data/skills.ts` — modify the `SKILLS` array.
2. **Cohort parameters**: Edit `src/data/cohort.ts` — adjust `DEPARTMENTS`, `FIRST_NAMES`, `LAST_NAMES`, or generation logic.
3. **Drives**: Edit the `DRIVES` array in `cohort.ts`.
4. **Policy versions**: Edit `POLICY_VERSIONS` in `cohort.ts`.
5. **Plans**: Edit `PLANS` array in `cohort.ts`.

⚠️ **Warning**: Changing cohort data or generation logic **requires updating fixture tests** in `src/engine/__tests__/fixtures.test.ts`. The tests assert exact numbers from the spec (112 eligible, 41 SQL-blocked, etc.).

## 🏷️ Centralised Skill-State Labels

All user-visible labels for the 5 skill states live in **`src/lib/labels.ts`**:

```typescript
export enum SkillState {
  CLAIMED = 'CLAIMED',
  OBSERVED = 'OBSERVED',
  EVIDENCE_LINKED = 'EVIDENCE_LINKED',
  VERIFIED = 'VERIFIED',
  EXPIRED = 'EXPIRED',
}
```

Rename them there — the entire UI updates automatically.

## 📋 Prototype Scope

| Category | What's Included |
|----------|-----------------|
| **BUILT** | UI flows: profile, consent, eligibility, appeals, audit ledger, signing and hashing run for real in-browser |
| **LIMITED** | Curated JDs, sandboxed code execution |
| **SIMULATED** | Email replies, forecasts, accreditation export, sandbox execution, CP-SAT scheduling |

**Never claim**: legal certification or guaranteed placement outcomes anywhere in the UI.

## 📦 Deviations from Spec

| Area | Deviation | Reason |
|------|-----------|--------|
| React version | 18.3 instead of 19 | `@react-three/fiber` peer dependency conflict |
| Tailwind | v4 via `@theme` (CSS-first) | Spec requirement |
| Three.js | `frameloop="demand"` + fallback | Performance + reduced-motion compliance |
| Charts | Custom SVG/React (no chart lib) | Spec: "No chart library with default styling" |
| Syntax highlighting | `sugar-high` v2.7 | Latest compatible version |

## ⚠️ Known Limitations

1. **Static export only** — no API routes, no server-side features, no `next/image` optimization.
2. **Offline-first** — all fonts self-hosted via npm, no network calls after `npm install`.
3. **Reduced motion** — full static fallbacks for all animations (no parallax, particles, tickers).
4. **Hydration safety** — no `Math.random()`, `Date.now()`, or locale-dependent formatting in render. Uses frozen `DEMO_NOW = 2026-12-03T10:30:00+05:30`.
4. **Web Crypto unavailable on HTTP** — uses `@noble/hashes` and `@noble/curves` for sync SHA-256 and Ed25519.
5. **Lenner only on landing/architecture/impact** — never wraps `/app` (uses `data-lenis-prevent` on modals).
6. **Page transitions** — custom curtain wipe, not `AnimatePresence` on Next.js pages.
7. **Fixture tests** — must pass exactly; modifying cohort data requires test updates.

## 📜 License

Prototype for Quasar 5.0 hackathon. Not for production use.