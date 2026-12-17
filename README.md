# Mittal Events

Premium event management website — enquiry-driven and quote-only.

Transforms blank products into personalised celebrations through professional event planning, coordination, decoration, catering, photography, entertainment, and venue management.

---

## Table of Contents

- [About](#about)
- [Project Status](#project-status)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Available Scripts](#available-scripts)
- [Build Order (Phase 1)](#build-order-phase-1)
- [Admin Access](#admin-access)
- [Deployment](#deployment)
- [Content Integrity](#content-integrity)
- [Security](#security)
- [License](#license)

---

## About

**Brand:** Mittal Events  
**Tagline:** Every Occasion Deserves Extraordinary  
**Website:** mittalevents.in *(confirm domain before launch)*  
**Location:** Plot No. 143 & 413/1/B, Laxmigudam, Rajendranagar Mandal, Ranga Reddy District, Telangana 500077  
**Founders:** Yash, Vishal and Kavya

The site is a marketing and enquiry platform:

- Customers browse services and portfolio
- Customers submit a 3-step enquiry wizard
- Team follows up on WhatsApp or phone
- Quotation shared; event details finalised
- Advance payment collected **offline**

## Project Status

| Phase | Requirements | Status |
|-------|--------------|--------|
| Phase 1 | REQ-001 → REQ-024 | **23/24 complete** — REQ-024 (Deployment) pending |
| Completed | REQ-022 Mobile Responsiveness & Accessibility | Lighthouse accessibility 100 on all public pages; 0 keyboard traps; 0 contrast failures |
| Completed | REQ-023 Security Hardening | CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy headers; admin API 401/403 verified; upload magic-byte validation active |

**Next:** Configure production env vars on Hostinger → `pnpm build` → `pnpm preview` → deploy (REQ-024).

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Nuxt 4 + Vue 3 (Composition API only) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| Fonts | Playfair Display (display) + Inter (body) |
| State | Nuxt `useState` + composables (no Pinia) |
| Database | PostgreSQL on Supabase |
| ORM | Prisma 7 (driver adapter `@prisma/adapter-pg`) |
| Auth | Supabase Auth (email/password, admin only) |
| Storage | Supabase Storage (bucket: `media`) |
| Images | `@nuxt/image`, sharp pipeline (WebP) |
| Validation | Zod |
| Email | Resend |
| WhatsApp | `wa.me` deep links (no Cloud API in Phase 1) |
| SEO | Nuxt `useSeoMeta`, JSON-LD, `@nuxtjs/sitemap` |
| Hosting | Hostinger Node.js + Cloudflare DNS/CDN |

## Folder Structure

```
mittalevents/
├── CLAUDE.md              ← Claude Code instructions (root)
├── README.md              ← this file
├── .env.example           ← template (copy to .env)
├── nuxt.config.ts
├── prisma.config.ts
├── app/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   ├── plugins/
│   ├── utils/
│   └── app.vue
├── shared/
│   ├── schemas/           ← Zod schemas
│   ├── constants/
│   └── types/
├── server/
│   ├── api/
│   └── utils/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
└── docs/
    └── mittal-events/
        ├── steering.md
        └── phase-1-requirements.md
```

## Prerequisites

- **Node.js 22 LTS** (recommended; matches Hostinger production)
- **pnpm** (package manager — mandatory, never npm or yarn)
- **Git**
- **Supabase account** (free tier) — needed from REQ-003 onwards
- **Resend account** (free tier) — needed from REQ-011 onwards
- **Hostinger Node.js hosting** + domain — needed at launch (REQ-024)

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
# Required at boot
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
SUPABASE_URL="https://..."
SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."
RESEND_API_KEY="re_..."
EMAIL_FROM="Mittal Events <notifications@mittalevents.in>"
NOTIFICATION_EMAIL="info@mittalevents.com"
NUXT_PUBLIC_SITE_URL="https://mittalevents.in"

# Optional (analytics inactive until provided)
NUXT_PUBLIC_GA_MEASUREMENT_ID="G-XXXXXXXXXX"
NUXT_PUBLIC_GSC_VERIFICATION="..."
TURNSTILE_SECRET_KEY="..."
NUXT_PUBLIC_TURNSTILE_SITE_KEY="..."
```

Never commit `.env`. `.env.example` is safe to commit.

## Installation

```bash
# 1. Clone / open the project folder
cd E:\Project_Mittal_events\MittalEvents

# 2. Install dependencies
pnpm install

# 3. Copy environment template
copy .env.example .env
# then edit .env with your Supabase and Resend credentials

# 4. Run in development
pnpm dev
```

## Database Setup

```bash
# Generate Prisma client
pnpm prisma generate

# Create migration and apply to local database
pnpm prisma migrate dev --name init

# Seed initial data (9 services, 6 capabilities, settings singleton)
pnpm prisma db seed

# Open Prisma Studio to inspect data
pnpm prisma studio
```

Seed data is idempotent — running twice does not duplicate records.

## Available Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` | Start Nuxt dev server at `localhost:3000` |
| `pnpm build` | Production build (outputs `.output/`) |
| `pnpm preview` | Preview production build locally |
| `pnpm typecheck` | TypeScript strict check |
| `pnpm prisma generate` | Generate Prisma client |
| `pnpm prisma migrate dev --name <name>` | Create and apply a migration |
| `pnpm prisma db seed` | Run seed script |
| `pnpm prisma studio` | Open database GUI |
| `pnpm prisma migrate deploy` | Apply migrations on production |

## Build Order (Phase 1)

Requirements are built sequentially. Do not skip ahead.

| Step | REQ | Title | Status |
|------|-----|-------|--------|
| 1 | REQ-001 | Project Setup & Configuration | [x] |
| 2 | REQ-002 | Design System & Brand Foundation | [x] |
| 3 | REQ-003 | Database, Prisma & Seed Data | [x] |
| 4 | REQ-004 | Site Shell: Header, Footer, WhatsApp CTA | [x] |
| 5 | REQ-005 | Homepage | [x] |
| 6 | REQ-006 | Services Pages | [x] |
| 7 | REQ-007 | Portfolio & Gallery | [x] |
| 8 | REQ-008 | About Page | [x] |
| 9 | REQ-009 | Contact Page & Enquiry Wizard | [x] |
| 10 | REQ-010 | Enquiry API & Spam Protection | [x] |
| 11 | REQ-011 | Email Notifications (Resend) | [x] |
| 12 | REQ-012 | WhatsApp Deep Links & Templates | [x] |
| 13 | REQ-013 | Authentication & Admin Roles | [x] |
| 14 | REQ-014 | Media Library & Image Pipeline | [x] |
| 15 | REQ-015 | Admin Dashboard | [x] |
| 16 | REQ-016 | Admin Enquiry Management | [x] |
| 17 | REQ-017 | Admin Content Management | [x] |
| 18 | REQ-018 | Admin Settings | [x] |
| 19 | REQ-019 | SEO, Structured Data & Sitemap | [x] |
| 20 | REQ-020 | Analytics (GA4 + Search Console) | [x] |
| 21 | REQ-021 | Error Handling, Loading & Empty States | [x] |
| 22 | REQ-022 | Mobile Responsiveness & Accessibility | [x] |
| 23 | REQ-023 | Security Hardening | [x] |
| 24 | REQ-024 | Deployment & Launch Checklist | [ ] |

Full details and acceptance criteria are in `docs/mittal-events/phase-1-requirements.md`.

## Admin Access

- Admin accounts are **not self-registered**.
- Create manually in Supabase Auth + insert matching row in `admin_users` table with role `ADMIN` or `EDITOR`.
- ADMIN: full access including settings and deletion.
- EDITOR: create/edit content; cannot delete or change settings.
- Login at `/admin` → redirected to `/auth/login` if unauthenticated.

## Deployment

1. Build locally: `pnpm build`
2. Verify locally: `pnpm preview`
3. Set all environment variables in Hostinger panel
4. Configure Hostinger Node.js hosting:
   - Node version: 22 LTS
   - Start command: `node .output/server/index.mjs`
   - Build output: `.output/`
5. Connect `mittalevents.in` via Cloudflare; enable SSL (Full/strict)
6. Run production migration: `pnpm prisma migrate deploy`
7. Seed production content manually or via seed script
8. Soft launch test: register admin → submit test enquiry → verify email + WhatsApp deep link

Resend domain verification DNS records must be added in Cloudflare **grey-clouded (DNS only)** so mail delivery is not broken by proxying.

## Content Integrity

These rules are absolute:

- Never fabricate years of experience, event counts, client counts, awards, or cities served.
- Never invent testimonials — not even as placeholders.
- Never present stock photography as a past Mittal Events event.
- Testimonials, Achievements, and Featured Work sections remain hidden until real data is entered via the Admin Panel.

## Security

- All admin API routes enforce server-side role checks (`requireAdmin()`) — 401 unauthenticated, 403 wrong role verified
- Public enquiry endpoint is rate-limited with honeypot protection (Turnstile)
- All inputs validated with Zod on client and server
- Uploads re-encoded through `sharp`; 10 MB limit; JPG/PNG/WebP only; magic-byte sniffing enforced
- `.env` contains secrets and is never committed
- Never log passwords, tokens, or full personal contact data
- **Production security headers** (via Nuxt `routeRules`):
  - `Content-Security-Policy`: restricts scripts/styles/fonts/frames to self + allowed CDNs (GA4, YouTube, Vimeo, Instagram, Turnstile)
  - `Strict-Transport-Security`: `max-age=31536000; includeSubDomains; preload`
  - `X-Content-Type-Options`: `nosniff`
  - `Referrer-Policy`: `strict-origin-when-cross-origin`
  - `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`

---

**Documentation:** `docs/mittal-events/steering.md` (brand & architecture) · `docs/mittal-events/phase-1-requirements.md` (build requirements)
