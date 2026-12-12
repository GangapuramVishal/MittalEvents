# CLAUDE.md — Mittal Events

This file governs how Claude Code works in this repository.
It is not a summary of the project — it is the rulebook.

---

## 0. MANDATORY READING ORDER

Before doing **anything** on this project, read these two files in this order:

1. **`docs/mittal-events/steering.md`** — business, brand, architecture, schema,
   design system, API standards, security, deployment, coding standards.
2. **`docs/mittal-events/phase-1-requirements.md`** — 24 requirements with IDs,
   dependencies, build order and acceptance criteria.

Rules of precedence:

- **Brand, architecture, design system, schema** → `steering.md` is authoritative.
- **Scope, sequence, acceptance criteria** → `phase-1-requirements.md` is authoritative.
- **If the two files conflict, STOP and ask the user.** Do not resolve a conflict
  by guessing.
- Never begin implementation from memory of an earlier conversation. Re-read the
  requirement you are about to build.

---

## 1. PROJECT AT A GLANCE

**Mittal Events** — premium event management website + self-serve Admin Panel.
Quote-only business: no prices, no cart, no checkout, no online payments.

- Application root: **repository root** (`app/`, `server/`, `shared/`, `prisma/`).
- Docs root: `docs/mittal-events/`.
- Files such as `index.html`, `array.html`, `promise.html`, `functions.html` in
  the repository root are **unrelated practice files**. Never modify, delete or
  import them.
- Stack: Nuxt 4 · Vue 3 `<script setup>` · TypeScript strict · Tailwind CSS v4 ·
  Nitro · Supabase (Postgres + Auth + Storage) · Prisma 7 · Zod · Resend ·
  `wa.me` deep links · Hostinger + Cloudflare.
- Deliberately **not used**: Vuetify, Pinia, Nuxt Content, any e-commerce
  library, any customer account feature.

---

## 2. BUILD ORDER — NON-NEGOTIABLE

Build requirements in the exact sequence defined in
`phase-1-requirements.md` → "BUILD ORDER":

```
REQ-001 → REQ-002 → REQ-003 → REQ-004 → REQ-005 → REQ-006 →
REQ-007 → REQ-008 → REQ-009 → REQ-010 → REQ-011 → REQ-012 →
REQ-013 → REQ-014 → REQ-015 → REQ-016 → REQ-017 → REQ-018 →
REQ-019 → REQ-020 → REQ-021 → REQ-022 → REQ-023 → REQ-024
```

1. **One requirement at a time.** Never build two REQs in the same working step.
2. **Check dependencies first.** Before starting REQ-N, confirm every REQ listed
   under its "Depends on" line is complete and its "Done when" criteria are met.
   If not, stop and report which dependency is missing.
3. **Never skip ahead.** Do not implement features from later requirements, even
   if they seem trivial or related.
4. **Never implement excluded features.** No cart, checkout, payments, customer
   accounts, blog, pricing pages or WhatsApp Cloud API. They are listed in
   Appendix B of the requirements — treat them as forbidden in Phase 1.
5. When a requirement is finished, update its checkbox in the
   "PHASE 1 COMPLETION CHECKLIST" (`[ ]` → `[x]`) only after all "Done when"
   criteria pass.

---

## 3. REQUIREMENT DISCIPLINE

- **State the plan before coding.** Begin every task by restating:
  requirement ID, title, dependencies, and the exact "Done when" criteria you
  will verify.
- **Implement exactly the scope of the requirement.** No unrequested additions,
  no "while I'm here" refactors outside the requirement's files.
- **Any deviation needs approval.** If the requirement cannot be met as written
  (missing asset, external dependency unavailable, ambiguity), stop and ask the
  user. Do not silently substitute an approach.
- **Requirement IDs must appear in every progress report and commit message.**

Suggested commit message format:

```
feat(REQ-005): build homepage sections and empty-state rules

- Hero, trust strip, services grid, capabilities, process, CTA band
- Featured Work / Testimonials / Achievements render only with real data

Co-Authored-By: Claude Code <noreply@anthropic.com>
```

---

## 4. DESIGN CONSISTENCY — ENFORCED

The visual standard in `steering.md` §2 and §7 is not a suggestion. Every
screen must conform.

**Mandatory:**

- Colours **only** from the defined tokens (`gold-*`, `ink-*`, `ivory-*`,
  `stone-*`, `success`, `danger`, `warning`, `whatsapp`). Never introduce a new
  hex value into a component.
- Fonts **only** Playfair Display (display) + Inter (body/UI). No other face.
  *(Playfair Display replaced Cormorant Garamond by owner decision on
  2026-12-12 — high-contrast serif look matching the weddin.in reference;
  steering.md §2 updated accordingly.)*
- Gold is a gradient, never a flat yellow block.
- Contrast rule: **never gold body text on ivory**. Body copy is `ink-800` /
  `stone-600` on light; `ivory-100` / `stone-400` on dark.
- Radii: 2px. Borders: 1px hairlines. No rounded "bubbly" cards.
- Spacing rhythm: section `py-24 md:py-32`; container `max-w-[1240px] px-5 md:px-8`.
- Use existing primitives from `app/components/ui/`. If a primitive is missing,
  add it to `ui/` and reuse it — never style a one-off button inline.
- Motion: reveal 16px + fade, 700ms, `--ease-luxe`, 80ms stagger. Respect
  `prefers-reduced-motion`. No bounce, confetti, or autoplay audio.
- Mobile-first: build at 375px, then scale up. Minimum touch target 44×44px.
- Every image needs alt text. `@nuxt/image` only — never a raw `<img>`.
- Admin Panel: white surfaces, ink text, gold only for primary actions and
  active navigation.

**Brand guard:**

- Never stretch, recolour, shadow or crop the logo.
- Until a transparent SVG exists, use the CSS typographic wordmark in the
  header/footer. Never place the black-background JPG on ivory.
- Copy is premium and restrained: no exclamation-mark clutter, no emoji in
  headings, no discount language.

**When in doubt about a visual decision, ask — do not improvise.**

---

## 5. CONTENT INTEGRITY — ABSOLUTE

These come from the client's explicit instruction and override any temptation to
make the site look fuller:

1. **Never fabricate** years of experience, event counts, client counts,
   awards, cities served, or success rates.
2. **Never invent testimonials** — not even as placeholders. The testimonials
   section is hidden until real, published records exist.
3. **Never present stock photography as a past Mittal Events event.** Stock is
   allowed only as atmosphere (hero backgrounds, section art), never labelled as
   client work.
4. Portfolio pages render **only** genuine events uploaded through the Admin
   Panel.
5. Sections with no real data are **omitted entirely** — not filled with dummy
   numbers.
6. All business data (phones, emails, address, socials, WhatsApp numbers,
   analytics IDs, service-area copy) lives in `site_settings` and is editable in
   the Admin Panel. **Nothing may be hardcoded in a component.**

---

## 6. TESTING — DEFINITION OF DONE

A requirement is not complete until every applicable check passes. Report actual
results — never claim a check passed without running it.

**Required for every requirement:**

```bash
pnpm typecheck        # zero TypeScript errors, zero `any`
pnpm build            # production build must succeed
```

**Required manual verification:**

- Page renders at **375px** (iPhone SE) and **1440px** with no horizontal scroll.
- Keyboard-only navigation reaches every interactive element; focus ring visible.
- Loading, empty and error states exist for every data-driven section.
- No console errors or Vue warnings in dev.
- All links and CTAs navigate to the correct route.
- Forms: invalid input blocked, valid input succeeds, success/error feedback shown.

**API routes must be verified for:**

- `400` on invalid/missing body (first Zod error returned)
- `401` unauthenticated · `403` wrong role on `/api/admin/*`
- `404` unknown resource · `429` rate limit (enquiry endpoint)
- `500` path logs server-side and returns a generic message

**Per-requirement specifics:** use the "Done when" list in the requirement
verbatim as the acceptance test. Do not invent softer criteria.

**Performance/a11y gates (public pages, from REQ-019 onward):**

- Lighthouse mobile ≥ 90 performance, ≥ 90 accessibility.
- No layout shift from late-loading images (explicit width/height).

---

## 7. COMMON COMMANDS

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm typecheck
pnpm prisma generate
pnpm prisma migrate dev --name <name>
pnpm prisma db seed
pnpm prisma studio
```

---

## 8. SECURITY & ENVIRONMENT RULES

- `.env` is never committed. `.env.example` lists every variable with safe
  placeholders.
- `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`,
  `TURNSTILE_SECRET_KEY` are **server-only** — never expose in
  `runtimeConfig.public`.
- All `/api/admin/*` routes must call `requireAdmin()` (see steering §8). A
  client-side middleware is UX only and never a security boundary.
- All input is validated with Zod on both client and server. Server validation is
  mandatory even when the client already validates.
- Never log secrets, tokens, passwords, or full personal contact data.
- Uploads: validate magic bytes, re-encode through sharp, enforce 10 MB limit.

---

## 9. WORKING STYLE WITH THE USER

- The user is the product owner and reviews every requirement. Keep reports
  factual and short.
- If an external credential is missing (Supabase URL, Razorpay-style keys,
  Resend key, GA4 ID), **do not block the build** — implement the feature so it
  activates when the value is provided, and clearly flag what is pending.
- If documentation and reality diverge (e.g. a library no longer supports
  Nuxt 4), stop, explain the constraint, propose the minimal alternative, and
  wait for approval before changing the documented stack.
- Never start coding a requirement until the user has approved it.

**End-of-requirement report format:**

```
REQ-XXX — <title>
Status: complete | blocked
Changed: <files>
Verified: <commands run + results, manual checks performed>
Deviations: none | <what and why (pre-approved)>
Pending: <anything awaiting client input>
Next: REQ-YYY (approval required)
```

---

## 10. QUICK REFERENCE

| Need | Location |
|---|---|
| Business rules, brand, tokens | `docs/mittal-events/steering.md` §1–§2 |
| Folder structure | steering §5 |
| Prisma schema | steering §6 |
| Design tokens / CSS | steering §7 |
| API response + auth patterns | steering §8 |
| Upload rules | steering §10 |
| Email & WhatsApp templates | steering §11 |
| Coding standards | steering §17 |
| Content integrity rules | steering §18 |
| Pending client confirmations | steering §19 |
| Requirement list & order | `docs/mittal-events/phase-1-requirements.md` |

---

## 11. ENVIRONMENT & COMMANDS

**Windows PowerShell only** — this repo runs on Windows. Never use Unix/Bash commands (`pkill`, `grep`, `curl -s`, `&&` chaining). Use native PowerShell:

- Kill process: `Stop-Process -Name "node" -Force` or `Stop-Process -Name "vite" -Force`
- Run dev: `pnpm dev`
- Check HTTP: `Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing`
- Search files: `Get-ChildItem -Recurse -Filter "*.vue" | Select-String "pattern"`
- Typecheck: `pnpm typecheck`
- Build: `pnpm build`

All commands in this doc and reports use `pnpm` (not `npm`/`yarn`).
