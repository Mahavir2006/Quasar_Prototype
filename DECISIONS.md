# DECISIONS.md

All ambiguous choices from the build prompt, recorded for auditability.

---

## 1. React Version
**Decision**: React 18.3 (not 19)
**Reason**: `@react-three/fiber` v8 has peer dependency `react@">=18 <19"`. Using React 19 would break the 3D hero lattice.
**Impact**: None — all modern React patterns work in 18.3.

---

## 2. Tailwind CSS Version
**Decision**: Tailwind v4 (CSS-first `@theme`)
**Reason**: Spec explicitly requires v4 with `@theme` tokens. No `tailwind.config.js`.
**Impact**: All custom colors, radii, spacing defined in `src/styles/globals.css`.

---

## 3. PRNG Determinism
**Decision**: Mulberry32 seeded from hash of `"AXIOM-2027"`
**Reason**: Spec requires frozen snapshot S0, no `Math.random()` or `Date.now()` during render.
**Implementation**: `src/lib/prng.ts` exports `random()`, `randomInt()`, `randomChoice()`, etc. All data generation uses this.

---

## 4. Frozen Time
**Decision**: `DEMO_NOW = 2026-12-03T10:30:00+05:30` (ISO: `2026-12-03T10:30:00+05:30`)
**Reason**: Hydration safety, reproducible expiry calculations, consistent "X days ago" formatting.
**Usage**: All formatting functions in `src/lib/format.ts` use this constant.

---

## 5. Skill State Transitions
**Decision**: Enforced in store actions, never auto-Verified from code push
**Rules**:
- `git push` / repo link → `EVIDENCE_LINKED` max
- `video watched` / `reading watched` → `OBSERVED` max
- `VERIFIED` requires `VerificationEvent` with method ∈ {REPO_MUTATION, ARTIFACT_VIVA, MOCK_RUBRIC, MENTOR_ATTESTATION}
**Enforcement**: `useStudentStore.verifySkill()` only sets VERIFIED with explicit method + confidence.

---

## 6. Three-Way Gap Classification
**Decision**: Exact mapping from spec section 6.3
- **Actual Skill Gap** (Missing / Failed Mock) → Practice set + proof-producing mini-project
- **Evidence Gap** (Claimed / Observed / Evidence-linked) → Repo-Mutation / Artifact Viva / Mentor verification
- **Recency Gap** (Expired) → Refresh Micro-Task / Mock retake
**Implementation**: `src/engine/gap.ts` classifies per-skill, ranks by `requiredWeight × distance`.

---

## 7. Fairness Threshold
**Decision**: 4/5ths rule (Impact Ratio < 0.80 = mandatory human-review trigger)
**Reason**: Spec section 7.4 — "IR < 0.80 is a mandatory human-review trigger, not a legal verdict"
**Implementation**: `src/engine/fairness.ts` computes per-group SR, IR, flags failures. Only Pathway (Degree vs Polytechnic) fails in Plan B.

---

## 8. Plan Simulation Monotonicity
**Decision**: Propensity-seeded, top-k by `round(n × α × β)`
**Reason**: Spec requires "changing α or β sliders grows/shrinks set monotonically, particles flip one at a time"
**Implementation**: `src/engine/plans.ts` uses `getPropensity(student, planId)` derived from seeded hash. Top-k selection ensures monotonic growth.

---

## 9. Audit Ledger Hash Chain
**Decision**: `hash_n = SHA256(hash_{n-1} || tenant_id || actor_id || action || canonical_json(payload) || created_at)`
**Genesis**: `hash_0 = '0' × 64`
**Canonical JSON**: Sorted keys, no whitespace (`src/lib/canonical-json.ts`)
**Crypto**: `@noble/hashes` (sync SHA-256) — works offline, no Web Crypto dependency.
**Tamper Demo**: In-memory mutation at index k → verify fails at k, blocks before green, k red, after grey.

---

## 10. Credentials (W3C VC + Ed25519)
**Decision**: Real Ed25519 via `@noble/curves`, demo keypair labeled "DEMO KEY"
**Format**: W3C VC JSON-LD + Open Badges 3.0 context URLs (strings only, no fetches)
**Canonicalisation**: Simplified (sorted keys, no JCS) — tooltip discloses "simplified canonicalisation"
**Proof**: `DataIntegrityProof` with `eddsa-jcs-2022`-style cryptosuite string.

---

## 11. Scheduler
**Decision**: Backtracking constraint solver (not real OR-Tools)
**Label**: "OR-Tools CP-SAT (simulated in prototype)"
**Features**: 3 deliberate conflicts (Kestrel vs Lumen same cohort, Lab-3 double-booked, exam day), animate rearrangement on optimize.

---

## 12. R3F Hero Lattice
**Decision**: Lazy-mounted after `requestIdleCallback`, `frameloop="demand"`, DPR capped at 1.5
**Fallback**: Static SVG lattice with dashed-stroke animation for no-WebGL / reduced-motion / low-end
**LCP**: Static headline text, not canvas.

---

## 13. Lenis Scope
**Decision**: Only on `/`, `/architecture`, `/impact` — never on `/app`
**Implementation**: `LenisProvider` in `src/app/providers.tsx` wraps all, but `/app` layout adds `data-lenis-prevent` to scroll containers.
**Reason**: Spec: "Never inside /app" — inner panels use native scroll.

---

## 14. Page Transitions
**Decision**: Orange hairline curtain wipe + dark curtain before `router.push`
**Not**: `AnimatePresence` on Next.js pages (spec: "do not rely on AnimatePresence exit of Next pages")
**Implementation**: `src/components/fx/PageTransition.tsx` — `CurtainTransition` component.

---

## 15. Command Palette
**Decision**: `cmdk` with glass restyling
**Actions**: Navigate pages, switch personas, "Open Wind Tunnel", "Verify SQL", "Start guided demo", "Reset demo", jump to students/drives.

---

## 16. Toasts
**Decision**: `sonner` fully restyled — hairline border, mono ID, orange progress hairline
**Position**: Bottom-right, `z-[399]`

---

## 17. Custom Cursor
**Decision**: Small ring via rAF + lerp, hidden on touch, never replaces native cursor over text inputs
**Enlarges** over interactive targets (buttons, links, cards).

---

## 18. Font Loading
**Decision**: Self-hosted via npm (`geist` for Geist Sans/Mono, `@fontsource/instrument-serif` for italic)
**No**: `next/font/google` (requires network at build)
**Display**: `font-display: swap` with size-adjusted fallback — zero layout shift.

---

## 19. Colour Palette
**Decision**: Exact tokens from spec section 5.1
- No default Tailwind blue/indigo/purple anywhere
- Ember orange used as LIGHT (max 12% opacity), max 2 border-beams on screen
- No orange backgrounds on large areas

---

## 20. Copy Voice
**Decision**: Enforced banned words list (section 5.7)
**Banned**: seamless, unlock, empower, revolutionize, leverage, cutting-edge, next-gen, supercharge, "in today's fast-paced world"
**Approved**: Evidence-first verbs (prove, verify, simulate, decide, approve)

---

## 21. Accessibility
**Decision**: Full keyboard nav, visible orange focus rings, 4.5:1 contrast, never colour alone, `aria-live` for toasts/tickers, chart text alternatives + "View as table" toggle.

---

## 22. Performance Budgets
**Decision**: 
- LCP < 2.5s (static headline is LCP element)
- Landing JS < 250KB gzip (R3F lazy)
- 60fps: landing scroll, Wind Tunnel (240 particles), heatmap hover, kanban drag
- `content-visibility: auto` for below-fold, virtualise lists >100 rows

---

## 23. Test Gates
**Decision**: `npm run check` = typecheck + lint + test:sim + build
**Sim tests**: `vitest` runs `src/engine/__tests__/fixtures.test.ts` — asserts all fixture numbers, prints human-readable table.
**QA**: Playwright smoke — visits all routes, asserts zero console errors, screenshots at 1280/1440/1920.

---

## 24. Ananya & Priya Fixtures
**Ananya** (default student): `VP27-CE-014`, CE, CGPA 8.1, 0 backlogs, SQL `EVIDENCE_LINKED` (GitHub repo `ananya-k/inventory-api`), Backend Engineer readiness 64.
**Priya** (alternate): Polytechnic Electronics, SQL `EVIDENCE_LINKED` (lab-report/deployed project, NSQF Level 5), verifies via Artifact Viva or Mentor Co-Sign (`ALT_DB_MENTOR_VERIFIED`).

---

## 25. Recruiter Scope
**Decision**: Of 112 Kestrel-eligible, 91 granted `RECRUITER_DISCOVERY` + officer-approved. 21 invisible. Ananya appears live when eligible + consented; revoking consent removes her live.
**Implementation**: `useRecruiterStore.filterStudents()` filters by consent + eligibility in real-time.

---

## 26. Demand Data Honesty
**Decision**: "Based on 24 curated/partner JDs, Sep–Dec 2026" label everywhere. Skill demand shares hardcoded; supply computed from cohort. Gap flagged when `demand − verified supply ≥ 10pp` and `sample ≥ 20`.

---

## 27. Empty/Loading/Error States
**Decision**: No placeholders, no lorem ipsum, no TODOs. Every visible control does something believable.
- Empty: "Nothing waiting on you. The queue is clear."
- Loading: Skeleton → content crossfade with shimmer (no spinners)
- Error: Inline with retry
- Denied: "Not in your grant" with reason

---

## 28. Guided Demo Architecture
**Decision**: State machine of step objects with `run()` calling store actions directly (never synthetic DOM clicks). Spotlight cutout via SVG mask + `ResizeObserver`. Any user interaction pauses tour. All timers cancellable.

---

## 29. 3D Canvas Fallback
**Decision**: CSS/SVG static lattice with dashed-stroke animation for no-WebGL, reduced-motion, or low-end devices. `next/dynamic` with `ssr:false`, mounted after `requestIdleCallback`.

---

## 30. Chart Libraries
**Decision**: Zero chart libraries with default styling. Custom SVG/React using `d3-scale`, `d3-shape`, `d3-array`, `d3-interpolate`, `d3-sankey`. No Recharts, Victory, Chart.js, etc.

---

*Last updated: 2026-12-03*