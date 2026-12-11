# Mittal Events — Phase 1 Requirements

**Goal:** Launch mittalevents.in as a premium enquiry-driven marketing site
with a self-serve Admin Panel. No e-commerce, no payments, no customer accounts.

**Read:** `docs/mittal-events/steering.md` before this file.

---

## HOW TO READ THIS FILE

Each requirement has:

- **ID:** Unique identifier (REQ-001)
- **Title:** What it is
- **Depends on:** Must complete these first
- **Build order:** The sequence in which to build
- **Frontend:** Vue/Nuxt build tasks
- **Backend:** Nitro/Prisma build tasks
- **Done when:** Objective completion criteria

Build steps are sequential. Do not start REQ-N until REQ-(N-1) is done.

---

## BUILD ORDER (ADJUSTED — PUBLIC UI FIRST, ADMIN LAST)

| Step | REQ | Title | Rationale |
|------|-----|-------|-----------|
| 1 | REQ-001 | Project Setup & Configuration | Foundation — everything depends on this |
| 2 | REQ-002 | Design System & Brand Foundation | Design quality must be set before pages |
| 3 | REQ-003 | Database, Prisma & Seed Data | Single source of truth for all content |
| 4 | REQ-004 | Site Shell: Header, Footer, WhatsApp CTA | Chrome used by every public page |
| 5 | REQ-005 | Homepage | Public launch surface |
| 6 | REQ-006 | Services Pages | 9 category pages + capability mapping |
| 7 | REQ-007 | Portfolio & Gallery | Genuine events only; empty state until client uploads |
| 8 | REQ-008 | About Page | Brand story; editable through Admin Panel |
| 9 | REQ-009 | Contact Page & Enquiry Wizard (UI) | Public conversion surface |
| 10 | REQ-010 | Enquiry API & Spam Protection | Server-side validation + submissions |
| 11 | REQ-011 | Email Notifications (Resend) | Team alert + customer acknowledgement |
| 12 | REQ-012 | WhatsApp Deep Links & Templates | Client's primary channel |
| 13 | REQ-013 | Authentication & Admin Roles | Supabase Auth + role guard |
| 14 | REQ-014 | Media Library & Image Pipeline | sharp pipeline + Supabase Storage |
| 15 | REQ-015 | Admin Dashboard | Overview + new-enquiry alert |
| 16 | REQ-016 | Admin Enquiry Management | The core business workflow |
| 17 | REQ-017 | Admin Content Management | Services, portfolio, testimonials, achievements, content blocks |
| 18 | REQ-018 | Admin Settings | Contact, socials, numbers, emails, analytics IDs |
| 19 | REQ-019 | SEO, Structured Data & Sitemap | Discoverability |
| 20 | REQ-020 | Analytics (GA4 + Search Console) | Optional until credentials provided |
| 21 | REQ-021 | Error Handling, Loading & Empty States | Cross-cutting polish |
| 22 | REQ-022 | Mobile Responsiveness & Accessibility | Cross-cutting polish |
| 23 | REQ-023 | Security Hardening | Rate limits, auth guards, headers |
| 24 | REQ-024 | Deployment & Launch Checklist | Hostinger + Cloudflare + go-live |

---

## REQ-001 — PROJECT SETUP & CONFIGURATION

**Depends on:** Nothing
**Build order:** Step 1

### Frontend
- Initialize Nuxt 4 project with pnpm (Node 22 LTS)
- Configure TypeScript strict mode in `tsconfig.json`
- Install runtime deps: `tailwindcss` v4 + `@tailwindcss/vite`, `@nuxt/image`,
  `@nuxt/fonts`, `@nuxtjs/sitemap`, `@nuxtjs/supabase` (verify Nuxt 4
  compatibility; fall back to `@supabase/ssr` if needed), `@lucide/vue`,
  `zod`, `@prisma/client` + `@prisma/adapter-pg`, `prisma` (dev),
  `sharp`, `resend`, `sanitize-html`
- Configure `@nuxt/image` remote pattern for the Supabase Storage domain
- Set up folder structure exactly as steering.md §5
- Configure `nuxt.config.ts`: modules, route rules, aliases,
  `site: { url, name }`
- Configure `@tailwindcss/vite` for Tailwind v4 (CSS-first config)
- Configure `@nuxt/fonts` for Cormorant Garamond + Inter (self-hosted)
- `app/assets/css/main.css` with design tokens (steering.md §7)
- Path aliases: `~/` `@/` → `app/` · `#shared` → `shared/` · `~~/` `@@/` → root
- Create `.env.example` listing every required variable (steering.md §16)
- `server/plugins/env.ts` — Zod-validate all env vars at boot; fail fast

### Done when
- `pnpm dev` runs without errors
- `pnpm typecheck` passes with zero errors
- Homepage shell loads at localhost:3000 (REQ-004 builds on this)
- `nuxt.config.ts` boots without missing modules

---

## REQ-002 — DESIGN SYSTEM & BRAND FOUNDATION

**Depends on:** REQ-001
**Build order:** Step 2

### Frontend
- `app/components/ui/` primitives: BaseButton (primary/secondary/ghost/whatsapp),
  BaseInput, BaseTextarea, BaseSelect, BaseCheckbox, BaseModal, BaseLightbox,
  BaseToast, BaseSkeleton, BaseBadge, BaseTabs, BasePagination, EmptyState,
  FieldError, FormField wrapper
- `GoldRule` (hairline divider), `EyebrowLabel` (gold, caps, tracking),
  `SectionHeading` (Cormorant Display)
- `WhatsAppButton` floating action (green #25D366, digits only in link)
- `ScrollProgress` optional top indicator
- Global CSS variables loaded; all colours from steering.md §2
- `app/layouts/default.vue` (public: header + footer + WhatsApp float),
  `app/layouts/auth.vue`, `app/layouts/admin.vue`
- Brand audit checklist rendered at `/_/brand` dev route: logo contrast on
  dark/light, token swatches, touch-target sizes — removed before production

### Done when
- Brand tokens render correctly on dark and ivory backgrounds
- All primitives respond to hover/focus/loading states
- Mobile touch targets ≥ 44px
- Gold-contrast rule verified (no gold body text on light surfaces)

---

## REQ-003 — DATABASE, PRISMA & SEED DATA

**Depends on:** REQ-001
**Build order:** Step 3

### Backend
- `prisma/schema.prisma` with full schema from steering.md §6 (13 models)
- `prisma.config.ts` pointing at Supabase (`DATABASE_URL`, `DIRECT_URL`)
- `server/utils/prisma.ts` — singleton client with `@prisma/adapter-pg`
- Run `pnpm prisma migrate dev --name init`
- Run `pnpm prisma generate`

### Seed data (`prisma/seed.ts`, run with `pnpm prisma db seed`)
- 9 services with slugs: `weddings-engagements`, `haldi-mehendi-sangeet`,
  `saree-functions`, `birthday-celebrations`, `housewarming`,
  `corporate-events`, `movie-promotions`, `private-parties`,
  `festival-celebrations` — each with tagline, short description, icon,
  seo fields, `isActive = true`
- 6 capabilities with icons and sort order
- `ServiceCapability` mapping (thoughtful mapping; every service maps to at
  least coordination + decoration + photography)
- `SiteSetting` singleton seeded with temporary values flagged in steering.md §19:
  phones (3), email `info@mittalevents.com`, address (spelling pending),
  service area "Hyderabad & Telangana. Destination events on request."
- `ContentBlock` seeds: `home.hero.*`, `home.trust.1-4`, `home.process.*`,
  `home.cta.*`, `about.*`, `contact.*`, `global.footer.*`,
  `legal.privacy.*`, `legal.terms.*` — editable labels, all text draft-copy
  marked for client review
- NO testimonials, NO achievements, NO portfolio events (sections stay hidden)

### Done when
- `pnpm prisma studio` opens and shows all tables
- 9 services + 6 capabilities visible in the database
- Seed runs idempotently (`pnpm prisma db seed` twice = no duplicates)

---

## REQ-004 — SITE SHELL: HEADER, FOOTER, WHATSAPP CTA

**Depends on:** REQ-001, REQ-002, REQ-003
**Build order:** Step 4

### Frontend
- `SiteHeader`: transparent at scroll-top, solid `ink-900` (95% opacity) on
  scroll; left = logo wordmark (or JPG on dark hero), center = nav
  (Home, Services, Portfolio, About, Contact, Enquire), right = [Enquire]
  gold button; hamburger drawer on mobile
- `SiteFooter`: dark, gold hairline top border, columns: logo + tagline,
  Quick Links, Shop By (service links), Contact info + WhatsApp numbers,
  bottom bar with copyright + policy links
- `WhatsAppButton`: bottom-right floating green circle, always visible,
  prefilled message from `site_settings.whatsappDefaultMessage` or default
- All phone numbers rendered from `site_settings` (never hardcoded)

### Done when
- Header shrinks correctly on scroll (smooth, no layout jump)
- Mobile drawer opens/closes with body scroll lock
- Footer columns stack correctly at 375px
- WhatsApp link opens `wa.me` with correct digits + message

---

## REQ-005 — HOMEPAGE

**Depends on:** REQ-004
**Build order:** Step 5

### Frontend — `pages/index.vue`, layout `default.vue`
Sections in exact order:

1. **Hero** — full-bleed atmospheric image/video with dark gradient overlay
   - Eyebrow: service area (from settings)
   - H1: tagline "Every Occasion Deserves Extraordinary" (Cormorant Garamond)
   - Subtext from `content_blocks.home.hero.subheading`
   - Two CTAs: [Plan Your Event] (gold primary → /enquire),
     [Explore Services] (outline → /services)
   - No auto-playing audio/video
2. **Trust strip** — 4 truthful, editable statements (no fabricated numbers):
   e.g. Hyderabad & Telangana · Destination Events on Request ·
   End-to-End Coordination · Personalised Planning (from content blocks)
3. **Signature Services** — 3×3 grid of the 9 services; icon, name,
   short description; hover gold border; click → `/services/[slug]`
4. **Our Capabilities** — 6 capability cards (icon, title, description)
5. **Featured Work** — rendered ONLY if an active portfolio event exists;
   otherwise section omitted entirely
6. **The Process** — 4 steps with gold connector: Enquire → Consult →
   Curate → Celebrate; [Start Planning] → /enquire
7. **Achievements strip** — rendered only if active achievements exist
8. **Testimonials** — rendered only if published testimonials exist
9. **CTA band** — dark background, gold border: "Let's plan something
   extraordinary" + WhatsApp button + [Plan Your Event]
10. **Footer** — from REQ-004

### Done when
- All sections render in order; empty sections gracefully omitted
- Featured Work / Testimonials / Achievements hidden with zero data
- All CTAs link to correct pages

---

## REQ-006 — SERVICES PAGES

**Depends on:** REQ-005
**Build order:** Step 6

### Frontend
- `pages/services/index.vue` — intro text (content block), 3×3 service grid,
  6 capability cards section, CTA band
- `pages/services/[slug].vue` — hero (service heroImageUrl or atmospheric
  placeholder), name, tagline, short + full description, related capabilities
  (from ServiceCapability), filtered portfolio gallery (6 items), [Plan This
  Event] → /enquire with service prefilled

### Backend
- `GET /api/services` — all active services, sorted; pagination optional
- `GET /api/services/[slug]` — single service with capability mappings

### Done when
- All 9 service pages load with correct content
- Related portfolio items show per service
- Service → enquire flow pre-selects the service

---

## REQ-007 — PORTFOLIO & GALLERY

**Depends on:** REQ-006
**Build order:** Step 7

### Frontend
- `pages/portfolio/index.vue` — filterable grid (chips: all + services),
  PortfolioCard (4:5 image, city, event type, name), hover gold border,
  empty state ("Our work is launching soon — enquire to see what we can do")
  until the client uploads real events
- `pages/portfolio/[slug].vue` — cover image, image gallery + lightbox
  (BaseLightbox), video embed facade (YouTube/Vimeo/Instagram via
  `VideoEmbed`), description, [Enquire about this event] button
- No fabricated events; no fake client names

### Backend
- `GET /api/portfolio` — active events, filter `?service=`, page/limit
- `GET /api/portfolio/[slug]` — single event with images

### Done when
- Grid filters correctly by service
- Lightbox opens on image click; video facade loads thumbnail first
- Zero-data state shows the honest coming-soon message

---

## REQ-008 — ABOUT PAGE

**Depends on:** REQ-007
**Build order:** Step 8

### Frontend — `pages/about/index.vue`
- Hero: dark, atmospheric image; H1 from `content_blocks.about.hero.heading`
- Founders story: three cards — Yash, Vishal, Kavya — typographic cards
  (initials monogram until client supplies photos); story copy from content
  blocks; draft copy marked for client review
- Values / why-us section (editable content blocks)
- Capabilities recap linked to `/services`
- Stats strip only if achievements exist
- [Start Planning] → /enquire

### Legal pages
- `pages/privacy/index.vue` and `pages/terms/index.vue` — rendered from
  `legal.privacy.body` / `legal.terms.body` content blocks; linked from footer
- Footer links to both pages (content blocks provide link text)

### Done when
- Founders section renders gracefully without photos
- All copy sourced from content blocks (editable in admin)

---

## REQ-009 — CONTACT PAGE & ENQUIRY WIZARD (UI)

**Depends on:** REQ-008
**Build order:** Step 9

### Frontend
- `pages/contact/index.vue` — contact info (address, phones, email,
  map embed from settings) + embedded EnquiryWizard in `kind=GENERAL` mode
- `pages/enquire/index.vue` — full-page 3-step wizard:
  - Step 1 Occasion: service chips (9 services + "Not sure yet"), event date,
    city/venue
  - Step 2 Details: guest count range, budget range, message
  - Step 3 Contact: name, phone, email, consent checkbox ("I agree to be
    contacted on WhatsApp or phone"), submit
- Progress indicator, per-step validation, cannot skip steps
- On submit: show reference number `ME-YYYY-0001` + "Our team will contact
  you on WhatsApp or phone within {X} working day(s)"

### Done when
- Wizard validates per step and blocks invalid submission
- Contact page shows live phone/email from settings
- Submission screen shows reference number correctly formatted

---

## REQ-010 — ENQUIRY API & SPAM PROTECTION

**Depends on:** REQ-009, REQ-003
**Build order:** Step 10

### Backend — `server/api/enquiries/index.post.ts`
- Zod schema (shared/schema/enquiry.ts):
  name 2–60, phone `+91` + 10 digits (normalised), email optional but
  validated, serviceId optional (valid cuid), eventDate optional future,
  cityVenue, guestCount, budgetRange (from constant ranges), message max 800,
  consent required, honeypot field must be empty
- Rate limit: 5 per 10 min + 20 per day per IP (Nitro `useStorage('cache')`)
- Optional Cloudflare Turnstile when `TURNSTILE_SECRET_KEY` present
- Create `Enquiry` with reference `ME-YYYY-0001`, status `NEW`,
  initial `EnquiryStatusHistory` entry status `NEW`
- Return `201 Created` `{ success: true, data: { reference, id } }`

### Done when
- Valid submission creates record + returns reference
- Invalid submission returns 400 with first Zod error
- Rate limit returns 429 after threshold
- Honeypot-filled submission silently ignored (no DB write)

---

## REQ-011 — EMAIL NOTIFICATIONS (RESEND)

**Depends on:** REQ-010
**Build order:** Step 11

### Backend — `server/utils/email.ts`
- `notifyAdmin(enquiry)` — HTML email to `site_settings.notificationEmail`:
  reference, all fields, admin link
- `acknowledgeCustomer(enquiry)` — only when email provided: reference,
  expected contact window from `enquiryAutoReplyDays`, summary
- Both use Resend; recipient/sender configurable via settings/env
- Failures logged; enquiry creation must NOT fail if email fails
- Templates match steering.md §11; no hardcoded addresses

### Done when
- Team receives email within seconds of submission
- Customer receives acknowledgement (when email given)
- Enquiry saved even if Resend is temporarily down

---

## REQ-012 — WHATSAPP DEEP LINKS & TEMPLATES

**Depends on:** REQ-011
**Build order:** Step 12

### Frontend
- Floating WhatsApp button (REQ-004) with digits from settings
- Service page CTA: prefilled "I'm interested in {service name}"
- Enquiry submission screen: [Continue on WhatsApp] link with prefilled ref
- Admin enquiry detail: [Open WhatsApp] with customer's number + ref message

### Backend — `server/utils/whatsapp.ts`
- `buildWhatsAppUrl(digits, message)` — digits-only normalisation
- No automated WhatsApp API (Cloud API deferred per client decision)
### Done when
- All buttons open `wa.me` with correct digits + prefilled text
- Admin can one-click message the customer from enquiry detail

---

## REQ-013 — AUTHENTICATION & ADMIN ROLES

**Depends on:** REQ-001, REQ-003
**Build order:** Step 13
### Frontend
- `pages/auth/login.vue` — email/password, Supabase Auth
- `middleware/admin.ts` — client guard: unauthenticated → /auth/login;
  wrong role → / (home)
- Navbar shows admin link when session valid

### Backend
- `GET /api/admin/me` — verify session + return AdminUser role
- Server-side `requireAdmin()` util (steering.md §8) used by all
  `/api/admin/*` routes
- Admin accounts: created manually in Supabase Auth + matching
  `admin_users` row with role `ADMIN`/`EDITOR`; no self-registration

### Done when
- Admin can log in with email/password
- Non-logged-in user hitting /admin/* is redirected to login
- EDITOR cannot access settings or delete endpoints

---

## REQ-014 — MEDIA LIBRARY & IMAGE PIPELINE

**Depends on:** REQ-013, REQ-003
**Build order:** Step 14

### Backend — `server/api/admin/upload.post.ts`,
`server/api/admin/media/index.get.ts`, `server/api/admin/media/[id].delete.ts`
- `POST /api/admin/upload` — multipart, requires auth:
  accepts JPG/PNG/WebP ≤ 10 MB, sharp pipeline (WebP re-encode,
  strip EXIF, full 2000px + thumb 800px), stores in Supabase bucket `media`,
  returns `media_assets` record
- `DELETE /api/admin/media/[id]` — refuse if referenced anywhere
- Supabase Storage bucket `media` public-read with long cache TTL

### Frontend
- `ImageUploader`: drag-drop, progress bar, preview, alt-text input (required),
  file-name/size shown, remove-and-reupload, max-size error
- `MediaPicker`: grid searchable by name; inserts URL into rich fields

### Done when
- Upload produces WebP full + thumb, metadata stored
- Invalid type / >10 MB / HEIC shows clear user error
- Deletion blocked when the asset is in use
- `sharp` native binary verified working on Hostinger Node 22 at deploy time
  (REQ-024); fallback plan documented if it fails

---

## REQ-015 — ADMIN DASHBOARD

**Depends on:** REQ-013
**Build order:** Step 15

### Frontend — `pages/admin/index.vue`
- Stat cards: New Enquiries (today), Total Enquiries, Active Services,
  Published Portfolio Events — all from DB
- Recent enquiries table (last 10) with reference, name, status, date,
  [View] → /admin/enquiries/[id]
- Quick actions: [New Enquiry], [New Portfolio], [New Service]

### Backend — `GET /api/admin/dashboard` (requireAdmin)

### Done when
- Stat cards show live counts
- Enquiries table sorted newest first
- Non-admin users blocked (403)

---

## REQ-016 — ADMIN ENQUIRY MANAGEMENT

**Depends on:** REQ-013
**Build order:** Step 16

### Frontend — `pages/admin/enquiries/index.vue` + `[id].vue`
- List: table with reference, customer, phone, service, date, status badge,
  [View]; filter by status + search; pagination
- Detail: full enquiry card, status dropdown (per allowed transitions),
  [Save Status] (writes `EnquiryStatusHistory`), admin notes textarea,
  [Open WhatsApp] button (manual `wa.me` deep link — status changes never
  send messages automatically)

### Backend
- `GET /api/admin/enquiries` — paginated, filterable, searchable
- `GET /api/admin/enquiries/[id]`
- `PUT /api/admin/enquiries/[id]` — status + notes; validate transitions
  per the transition map in `shared/constants/enquiry.ts`:
  `NEW → CONTACTED → QUOTATION_SENT → FINALISED → COMPLETED`,
  any active status → `LOST`. No arbitrary jumps.

### Done when
- Team can triage an enquiry end to end
- Status change is audited in history table
- WhatsApp button works from detail page

---

## REQ-017 — ADMIN CONTENT MANAGEMENT

**Depends on:** REQ-013, REQ-014
**Build order:** Step 17

### Frontend — admin sub-pages:
- `/admin/services` — table + create/edit: name, slug, tagline, descriptions,
  icon, hero image (MediaPicker), capabilities multi-select (6 capabilities),
  SEO fields, active/sort order — all on one edit form
- `/admin/services/[id].vue` — edit page for a single service
- `/admin/portfolio` — create/edit event: title, slug, service, city, date,
  summary, description, cover image, featured toggle, gallery images +
  captions/video URLs
- `/admin/testimonials` — name, city, event type, quote, rating, source,
  published toggle (hidden until published)
- `/admin/achievements` — label, value, suffix, icon, active toggle
- `/admin/content` — grouped form from `content_blocks`: Home / About /
  Contact / Footer sections; rich text + image fields

### Backend — full CRUD for service, capability, portfolio, portfolio_image,
testimonial, achievement, content-block; all requireAdmin

### Done when
- Client can create a service with images and capability mapping
- Portfolio event appears on /portfolio only when active
- Testimonial with isPublished=false never renders publicly
- Content-block edits reflect site-wide without deploy

---

## REQ-018 — ADMIN SETTINGS

**Depends on:** REQ-013
**Build order:** Step 18

### Frontend — `pages/admin/settings/index.vue`
- Business: name, tagline, primary phone, address lines, city, state,
  pincode, service area, map embed URL
- Contacts: phone numbers array (number + label), WhatsApp numbers array,
  public email, notification email, auto-reply days
- Socials: Instagram, Facebook, YouTube URLs
- Integrations: GA4 measurement ID, GSC verification token (Turnstile keys
  are environment variables only — not editable in Admin Panel)
- WhatsApp default message template

**Settings precedence for analytics:** Admin Panel value (DB) takes priority;
if empty, falls back to `runtimeConfig.public` env var. With neither set,
analytics stays fully inactive.
- [Save] persists to `site_settings`; all values feed public pages

### Backend — `GET/PUT /api/admin/settings` (requireAdmin, ADMIN only)

### Done when
- Changing notification email changes where enquiry alerts go
- Empty analytics IDs keep analytics inactive
- Non-ADMIN roles blocked from settings

---

## REQ-019 — SEO, STRUCTURED DATA & SITEMAP

**Depends on:** REQ-005 … REQ-008 (all public pages)
**Build order:** Step 19

### Frontend
- `useSeoMeta` on every page with DB-driven title/description + fallbacks
- JSON-LD composable: `LocalBusiness`, `BreadcrumbList`, `Service`,
  `ImageGallery` (only when real data exists — no fake review markup)
- OG image: branded default + portfolio cover per event page
- Canonical URLs on all pages; `/admin` excluded via robots.txt
- `sitemap.xml` via @nuxtjs/sitemap with dynamic sources (services,
  active portfolio, static routes)

### Done when
- View source shows correct meta on home, service, portfolio pages
- sitemap.xml lists all public URLs
- JSON-LD validates in Rich Results Test (conceptually)

---

## REQ-020 — ANALYTICS (GA4 + SEARCH CONSOLE)

**Depends on:** REQ-004
**Build order:** Step 20

### Frontend
- `plugins/analytics.client.ts` — loads GA4 gtag only when a measurement ID
  is resolved (Admin Panel DB value first, then
  `runtimeConfig.public.gaMeasurementId` env fallback); otherwise no script
  is emitted
- Search Console: meta verification tag rendered only when `gscVerification`
  configured (DB first, then env)
- Console log in dev when analytics inactive

### Done when
- With IDs configured: pageview fires on navigation
- Without IDs: zero analytics code in the browser bundle

---

## REQ-021 — ERROR HANDLING, LOADING & EMPTY STATES

**Depends on:** REQ-005 … REQ-010
**Build order:** Step 21

### Frontend
- Page-level skeleton screens on initial load (match final layout shape)
- Shimmer cards for service/portfolio grids while fetching
- Button spinners + disabled state on every submission
- Toast system: success (green), error (red), info (blue), top-right,
  auto-dismiss 4s
- Custom `app/error.vue` branded 404 + 500 (statusCode-aware) with [Go Home]
- Network-offline banner when `navigator.onLine` false
- Empty states: no portfolio, no testimonials, no achievements,
  no enquiries — each with clear next step

### Done when
- No white screens or layout shift during data fetch
- Every form submission shows loading + result
- 404/500 pages render the brand

---

## REQ-022 — MOBILE RESPONSIVENESS & ACCESSIBILITY

**Depends on:** REQ-005 … REQ-010
**Build order:** Step 22

### Frontend
- Breakpoint 768px; mobile-first Tailwind
- Header drawer, filter drawer on portfolio, single-column forms
- Focus-visible rings on every interactive element
- Alt-text required on every image upload; decorative images get empty alt
- Contrast audit: body text ≥ 4.5:1 against background
- Touch targets ≥ 44px; no horizontal scroll at 375px

### Done when
- All pages tested at iPhone SE width (375px)
- Keyboard-only navigation reaches every control
- Lighthouse accessibility audit ≥ 90 on public pages

---

## REQ-023 — SECURITY HARDENING

**Depends on:** REQ-010, REQ-013, REQ-014
**Build order:** Step 23

### Backend / Config
- All `/api/admin/*` enforce `requireAdmin()` (ADMIN for settings/deletes,
  EDITOR for create/edit)
- `server/plugins/env.ts` validates all secrets at boot
- Public enquiry endpoint rate-limited + honeypot + optional Turnstile
- Uploads: magic-byte sniffing, sharp re-encode, size caps, no raw storage
- Security headers via route rules (X-Content-Type-Options, Referrer-Policy,
  HSTS, CSP allowing self + GA4 + YouTube/Vimeo/Instagram frames + Turnstile)
- `prisma migrate deploy` run on production DB, not client-side

### Done when
- Attempting admin API without session returns 401
- Wrong role returns 403
- Oversized / bad-type upload rejected with clear error
- Security headers present on all responses

---

## REQ-024 — DEPLOYMENT & LAUNCH CHECKLIST

**Depends on:** All REQ-001 … REQ-023 complete and tested
**Build order:** Step 24

### Steps
1. `pnpm build` → `pnpm preview` locally; verify no console errors
2. Set all env vars in Hostinger panel (steering.md §16 list)
3. Hostinger Node.js hosting: Node 22, start `node .output/server/index.mjs`,
   Nitro preset `node-server`, upload `.output/`
4. Connect `mittalevents.in` via Cloudflare; enable SSL (Full/strict)
5. `pnpm prisma migrate deploy` on production database
6. Seed production content (run seed or insert settings manually)
7. Confirm `sharp` native binary works on Hostinger Node 22; deploy fallback
   plan if it fails
8. Soft launch test:
   - Register an admin via Supabase dashboard + DB row
   - Submit test enquiry → appears in Admin Panel + email received
   - WhatsApp deep link opens correctly
   - Admin changes setting → public page updates within 60s
9. Replace premium placeholder images gradually through Admin Panel
   (tracked in `docs/mittal-events/placeholders.md`, created during REQ-024)

### Done when
- mittalevents.in loads with SSL padlock
- Test enquiry flows end to end (form → DB → email → admin panel)
- Admin can log in and edit content
- Placeholder assets logged and replaceable without code

---

## PHASE 1 COMPLETION CHECKLIST

```
Step 1   REQ-001  Project Setup & Configuration                    [x]
Step 2   REQ-002  Design System & Brand Foundation                 [x]
Step 3   REQ-003  Database, Prisma & Seed Data                     [x]
Step 4   REQ-004  Site Shell: Header, Footer, WhatsApp CTA         [X]
Step 5   REQ-005  Homepage                                         [X]
Step 6   REQ-006  Services Pages                                   [X]
Step 7   REQ-007  Portfolio & Gallery                              [x]
Step 8   REQ-008  About Page                                       [x]
Step 9   REQ-009  Contact Page & Enquiry Wizard (UI)               [X]
Step 10  REQ-010 Enquiry API & Spam Protection                     [X]
Step 11  REQ-011 Email Notifications (Resend)                      [x]
Step 12  REQ-012 WhatsApp Deep Links & Templates                   [x]
Step 13  REQ-013 Authentication & Admin Roles                      [x]
Step 14  REQ-014 Media Library & Image Pipeline                    [x]
Step 15  REQ-015 Admin Dashboard                                   [x]
Step 16  REQ-016 Admin Enquiry Management                          [x]
Step 17  REQ-017 Admin Content Management                          [x]
Step 18  REQ-018 Admin Settings                                    [x]
Step 19  REQ-019 SEO, Structured Data & Sitemap                    [x]
Step 20  REQ-020 Analytics (GA4 + Search Console)                  [x]
Step 21  REQ-021 Error Handling, Loading & Empty States            [x]
Step 22  REQ-022 Mobile Responsiveness & Accessibility             [x]
Step 23  REQ-023 Security Hardening                                [ ]
Step 24  REQ-024 Deployment & Launch Checklist                     [ ]
```

Phase 1 is complete when all 24 boxes are ticked.

---

## APPENDIX A — ENVIRONMENT VARIABLES

Required at boot:
```
DATABASE_URL           # Supabase PostgreSQL (pooled)
DIRECT_URL             # Supabase direct connection (migrations)
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_STORAGE_BUCKET=media
RESEND_API_KEY
EMAIL_FROM
NOTIFICATION_EMAIL     # fallback; overridden by site_settings
NUXT_PUBLIC_SITE_URL
```

Optional (inactive until provided):
```
NUXT_PUBLIC_GA_MEASUREMENT_ID
NUXT_PUBLIC_GSC_VERIFICATION
TURNSTILE_SECRET_KEY
NUXT_PUBLIC_TURNSTILE_SITE_KEY
```

---

## APPENDIX B — EXPLICITLY EXCLUDED FROM PHASE 1

- Online payments / deposits / booking engine
- Customer login or customer accounts
- Shopping cart / checkout
- Razorpay or any payment gateway
- Meta WhatsApp Cloud API (deep links only)
- Blog, FAQ page, availability calendar
- Vendor portal, CRM, multi-admin UI
- Public pricing or package tiers
- Multi-language / i18n

These are Phase 2 candidates only, and only if the business asks.
