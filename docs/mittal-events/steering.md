# Mittal Events — Kiro Steering File

> Permanent context for AI coding sessions.
> Read this file before reading `phase-1-requirements.md`.
> This file changes only when the business or brand direction changes.

---

## 1. BUSINESS OVERVIEW

**Brand:** Mittal Events
**Website:** mittalevents.in *(domain to be confirmed — see §19)*
**Tagline:** Every Occasion Deserves Extraordinary
**Type:** Premium event management and event production company
**Location:** Plot No. 143 & 413/1/B, Laxmigudam, Rajendranagar Mandal,
Ranga Reddy District, Telangana 500077 *(spelling to be verified — see §19)*
**Service area:** Hyderabad & Telangana (primary). Destination events across
India on request. All service-area copy is editable in Admin → Settings.

**Founders:** Yash, Vishal and Kavya — three friends who started Mittal Events
from a shared dream and a passion for creating extraordinary celebrations.

### What the business does
Plans and executes celebrations end to end: concept, coordination, decoration,
catering, photography, entertainment and venue management. Execution is managed
in-house with external vendors engaged as event requirements demand.

### Services (9 categories — each has its own page)
Weddings & Engagements · Haldi, Mehendi & Sangeet · Saree Functions ·
Birthday Celebrations · Housewarming · Corporate Events · Movie Promotions ·
Private Parties · Festival Celebrations

### Capabilities (6)
Complete Event Coordination · Decoration · Catering · Photography ·
Entertainment · Venue Management

### How an enquiry becomes an event
1. Visitor submits the enquiry wizard (or messages on WhatsApp)
2. Team contacts them on WhatsApp or phone
3. Requirements are discussed
4. A written quotation is shared
5. Event details are finalised
6. Advance payment is collected **offline** — never on the website

### Business rules
- **Quote-only.** No prices, packages or "starting from" figures anywhere public.
- **No online payments, deposits or bookings in Phase 1.** No cart, no checkout.
- Every enquiry is stored, emailed to the team, and visible in the Admin Panel.
- The site must never invent achievements, testimonials or completed events.

---

## 2. BRAND & VISUAL IDENTITY

### Logo
- Supplied as JPG only. Vector (SVG) is pending.
- Mark: interlocking gold "M" with a figure reaching toward a four-point star.
- Wordmark: high-contrast serif "MITTAL" + wide-tracked sans "EVENTS" with
  gold rules and a diamond sparkle.
- Must work on **black** (primary) and **ivory** backgrounds.
- **Interim rule:** until an SVG with transparency exists, the header uses a
  typographic wordmark (`MITTAL` in Playfair Display, `EVENTS` in Inter,
  gold rules) built in CSS. Do not place the black-background JPG on ivory.
- Never stretch, recolour, add shadows to, or crop the logo.

### Visual direction: "Royal Editorial"
Deep black, metallic gold, ivory paper. Large photography, hairline gold rules,
generous negative space, restrained motion, all-caps micro-labels. The opposite
of a cluttered wedding website: quiet, confident, expensive.

### Colour tokens
```
Gold   50 #FBF7ED   100 #F7EFD9   200 #EEDFB4   300 #E3C87E   400 #D4B05F
       500 #C9A24B (primary)      600 #AF8838   700 #8C6B2F   800 #6B5126
       900 #4E3C1E
Ink    950 #080808   900 #0E0E0E   800 #171715   700 #22221F   600 #2E2E2A
Ivory  50 #FBF9F4    100 #F7F3EA   200 #EFE9DB
Stone  400 #A39C8F   500 #8A8378   600 #6B655C
Status Success #2F7D4F · Danger #B3352C · Warning #B7791F
WhatsApp #25D366 (reserved for WhatsApp actions only)
```
Gold is a **gradient**, never flat yellow: `linear-gradient(135deg,#E3C87E,#C9A24B 55%,#A8813A)`.

### Typography
| Role | Face | Weights | Notes |
|---|---|---|---|
| Display | Playfair Display | 400–700 + italic | Headlines, event titles, quotes |

> **2026-12-12 owner-approved change:** Playfair Display replaced Cormorant
> Garamond as the display face (high-contrast serif, following the weddin.in
> reference the owner supplied). Inter remains the body/UI face.
| Body / UI | Inter | 400–600 | Everything else |

Fluid scale via `clamp()`:
- Hero `clamp(2.75rem, 7vw, 5.25rem)`, line-height 1.02
- H2 `clamp(2rem, 4vw, 3.25rem)`
- H3 `clamp(1.35rem, 2vw, 1.75rem)`
- Eyebrow `0.75rem`, uppercase, letter-spacing `.24em`, gold-500
- Body 16–18px, line-height 1.7

### Contrast rule (important)
Gold-500 on ivory is ~2.9:1 — **never** use gold for body text on light
backgrounds. Gold text only on ink backgrounds or for large display type.
Body text on light surfaces is `ink-800` / `stone-600`.

### Layout
- Container `max-w-[1240px]`, padding `px-5 md:px-8`
- Section rhythm `py-24 md:py-32`
- Radii: 2px on cards/inputs/buttons (sharp, formal)
- Borders: 1px hairlines only — ivory-200 on light, `white/8` on dark
- Grids: 4:5 portrait for portfolio cards, 16:9 heroes, 1:1 media library

### Motion
- Reveal on scroll: 16px rise + fade, 700ms, `cubic-bezier(.22,1,.36,1)`, 80ms stagger
- Hover: border → gold, `translateY(-2px)`, 300ms
- Respect `prefers-reduced-motion` (disable transforms, keep opacity)
- No bounce, no confetti, no auto-playing sound

### Imagery rules
- Licensed stock imagery may be used for **atmosphere only** (hero backgrounds,
  section art). It must never be labelled as a past Mittal Events event.
- Portfolio items must be genuine events supplied by the client.
- Every uploaded image requires alt text.

---

## 3. ARCHITECTURE

One Nuxt application. No separate admin app.

```
mittalevents.in/          → Public marketing site (SSR)
mittalevents.in/admin     → Admin Panel (ADMIN / EDITOR only)
```

**Roles**
- `ADMIN` — full access including settings and deletion
- `EDITOR` — create/edit content; cannot delete or change settings

**Layouts**
- `default.vue` — public pages (header, footer, WhatsApp float)
- `auth.vue` — admin login
- `admin.vue` — admin shell (sidebar, topbar)

**Content model**
Every piece of public copy, service, portfolio item, achievement, testimonial and
contact detail lives in PostgreSQL and is editable from the Admin Panel.
Nothing the client will want to change is hardcoded in a `.vue` file.

---

## 4. TECH STACK

### Chosen
```
Framework        Nuxt 4 (latest stable 4.x) + Vue 3 Composition API + TypeScript strict
Styling          Tailwind CSS v4 via @tailwindcss/vite
Fonts            @nuxt/fonts — Playfair Display + Inter (self-hosted)
Images           @nuxt/image — <NuxtImg>/<NuxtPicture> only
Icons            @lucide/vue
Validation       Zod (schemas in shared/schemas, shared by client + server)
State            Nuxt useState + composables (no Pinia)
Database         PostgreSQL on Supabase + Prisma 7 (driver adapter @prisma/adapter-pg)
Auth             Supabase Auth (email/password) with role check in PostgreSQL
Storage          Supabase Storage — public bucket `media`
Image pipeline   sharp (resize, re-encode WebP, strip EXIF)
Email            Resend
WhatsApp         wa.me deep links from configurable numbers (no Cloud API in Phase 1)
SEO              @nuxtjs/sitemap + Nuxt native useSeoMeta + JSON-LD composables
Hosting          Hostinger Node.js (Nitro node-server) + Cloudflare DNS/CDN
```

### Deliberately excluded (with reason)
| Excluded | Reason |
|---|---|
| Vuetify | Material components fight the bespoke luxury design; a small custom primitive set is faster and cleaner |
| Pinia | No shared cross-page state; `useState` + server routes are sufficient |
| Nuxt Content | Content must be editable without git commits — DB + Admin Panel is one source of truth |
| E-commerce anything | Business is quote-only, payments happen offline |
| Customer accounts | No customer-facing features require login |
| Meta WhatsApp Cloud API | Deep links cover the job; API adds approval/template overhead. Revisit in Phase 2 |
| Blog / CMS pages | Not in Phase 1 scope |

### Version discipline
Use the latest stable compatible versions at install time and commit `pnpm-lock.yaml`.
Verify Nuxt 4 compatibility of `@nuxtjs/supabase` and `@nuxtjs/sitemap` at install;
if `@nuxtjs/supabase` is incompatible, fall back to `@supabase/ssr` cookie helpers.

---

## 5. FOLDER STRUCTURE (Nuxt 4)

```
mittal-events/
├── app/
│   ├── assets/
│   │   ├── css/main.css
│   │   └── images/placeholders/
│   ├── components/
│   │   ├── ui/          BaseButton, BaseInput, BaseTextarea, BaseSelect,
│   │   │                BaseCheckbox, BaseModal, BaseLightbox, BaseToast,
│   │   │                BaseSkeleton, BaseBadge, BaseTabs, BasePagination,
│   │   │                GoldRule, EyebrowLabel, SectionHeading, EmptyState,
│   │   │                FieldError, WhatsAppButton
│   │   ├── layout/      SiteHeader, SiteFooter, MobileMenu, ScrollProgress
│   │   ├── home/        HeroSection, TrustStrip, ServicesGrid, CapabilitiesRow,
│   │   │                FeaturedWork, ProcessSteps, AchievementsStrip,
│   │   │                TestimonialsSection, CtaBand
│   │   ├── portfolio/   PortfolioCard, PortfolioGrid, PortfolioFilter,
│   │   │                PortfolioLightbox, VideoEmbed
│   │   ├── services/    ServiceCard, CapabilityCard
│   │   ├── forms/       EnquiryWizard, StepOccasion, StepDetails, StepContact,
│   │   │                ChoiceChips, RangeChips
│   │   ├── media/       ImageUploader, MediaPicker, MediaGrid
│   │   └── admin/       AdminSidebar, AdminStatCard, EnquiryTable, StatusBadge,
│   │                    ContentBlockForm, RepeatableList
│   ├── composables/     useSiteSettings, useContent, useSeo, useStructuredData,
│   │                    useEnquiryWizard, useReveal, useToast, useAdminApi
│   ├── layouts/         default.vue, auth.vue, admin.vue
│   ├── middleware/      admin.ts (client guard; server APIs also enforce)
│   ├── pages/
│   │   ├── index.vue
│   │   ├── services/index.vue · services/[slug].vue
│   │   ├── portfolio/index.vue · portfolio/[slug].vue
│   │   ├── about/index.vue
│   │   ├── contact/index.vue
│   │   ├── enquire/index.vue
│   │   ├── privacy/index.vue · terms/index.vue
│   │   ├── auth/login.vue
│   │   └── admin/
│   │       ├── index.vue
│   │       ├── enquiries/index.vue · enquiries/[id].vue
│   │       ├── portfolio/index.vue · portfolio/[id].vue
│   │       ├── services/index.vue · services/[id].vue
│   │       ├── testimonials/index.vue
│   │       ├── achievements/index.vue
│   │       ├── media/index.vue
│   │       ├── content/index.vue
│   │       └── settings/index.vue
│   ├── plugins/         analytics.client.ts
│   ├── utils/           format.ts (currency/date), media-url.ts
│   ├── error.vue        ← branded 404 + 500 (single file, statusCode-aware)
│   └── app.vue
├── shared/
│   ├── schemas/         enquiry.ts, service.ts, portfolio.ts, settings.ts, common.ts
│   ├── constants/       enquiry.ts (ranges, statuses), navigation.ts, seo.ts
│   └── types/           index.ts
├── server/
│   ├── api/
│   │   ├── services/    index.get.ts, [slug].get.ts
│   │   ├── portfolio/   index.get.ts, [slug].get.ts
│   │   ├── content/     public.get.ts
│   │   ├── settings/    public.get.ts
│   │   ├── enquiries/   index.post.ts
│   │   └── admin/       me, dashboard, enquiries, services, capabilities,
│   │                    portfolio, testimonials, achievements, content-blocks,
│   │                    media, upload, settings
│   └── utils/           prisma.ts, auth.ts, media.ts, email.ts, whatsapp.ts,
│                        reference.ts, rate-limit.ts, cache.ts, sanitize.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── prisma.config.ts
├── nuxt.config.ts
├── .env.example
└── docs/
```

**Aliases:** `~/` and `@/` → `app/` · `~~/` `@@/` → root · `#shared` → `shared/`

---

## 6. DATABASE SCHEMA (PRISMA 7)

Connection URL lives in `prisma.config.ts` + `.env` (never in `schema.prisma`).

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

enum AdminRole {
  ADMIN
  EDITOR
}

enum EnquiryKind {
  EVENT
  GENERAL
}

enum EnquiryStatus {
  NEW
  CONTACTED
  QUOTATION_SENT
  FINALISED
  COMPLETED
  LOST
}

enum MediaKind {
  IMAGE
  VIDEO_EMBED
}

enum ContentBlockType {
  TEXT
  RICH_TEXT
  IMAGE_URL
  URL
}

model AdminUser {
  id          String    @id @default(cuid())
  supabaseId  String    @unique
  email       String    @unique
  name        String
  role        AdminRole @default(EDITOR)
  isActive    Boolean   @default(true)
  lastLoginAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  statusChanges EnquiryStatusHistory[]
  uploadedMedia MediaAsset[]

  @@map("admin_users")
}

model SiteSetting {
  id                     String   @id @default("singleton")
  businessName           String   @default("Mittal Events")
  tagline                String   @default("Every Occasion Deserves Extraordinary")
  primaryPhone           String
  phoneNumbers           Json?
  whatsappNumbers        Json?
  publicEmail            String
  notificationEmail      String
  addressLine            String?
  city                   String?
  state                  String?
  pincode                String?
  mapEmbedUrl            String?
  serviceArea            String?
  instagramUrl           String?
  facebookUrl            String?
  youtubeUrl             String?
  whatsappDefaultMessage String?
  enquiryAutoReplyDays   Int      @default(1)
  gaMeasurementId        String?
  gscVerification        String?
  updatedAt              DateTime @updatedAt

  @@map("site_settings")
}

model Service {
  id               String   @id @default(cuid())
  name             String
  slug             String   @unique
  tagline          String?
  shortDescription String
  description      String
  icon             String?
  heroImageUrl     String?
  seoTitle         String?
  seoDescription   String?
  isActive         Boolean  @default(true)
  sortOrder        Int      @default(0)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  capabilities    ServiceCapability[]
  portfolioEvents PortfolioEvent[]
  enquiries       Enquiry[]

  @@map("services")
}

model Capability {
  id          String  @id @default(cuid())
  title       String
  description String
  icon        String?
  sortOrder   Int     @default(0)
  isActive    Boolean @default(true)

  services ServiceCapability[]

  @@map("capabilities")
}

model ServiceCapability {
  serviceId    String
  capabilityId String

  service    Service    @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  capability Capability @relation(fields: [capabilityId], references: [id], onDelete: Cascade)

  @@id([serviceId, capabilityId])
  @@map("service_capabilities")
}

model PortfolioEvent {
  id           String    @id @default(cuid())
  title        String
  slug         String    @unique
  serviceId    String?
  city         String?
  eventDate    DateTime?
  summary      String?
  description  String?
  coverImageUrl String?
  isFeatured   Boolean   @default(false)
  isActive     Boolean   @default(true)
  sortOrder    Int       @default(0)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  service Service?         @relation(fields: [serviceId], references: [id])
  images  PortfolioImage[]

  @@index([serviceId, isActive])
  @@map("portfolio_events")
}

model PortfolioImage {
  id            String    @id @default(cuid())
  eventId       String
  url           String
  thumbUrl      String?
  caption       String?
  kind          MediaKind @default(IMAGE)
  videoProvider String?
  videoId       String?
  sortOrder     Int       @default(0)

  event PortfolioEvent @relation(fields: [eventId], references: [id], onDelete: Cascade)

  @@map("portfolio_images")
}

model MediaAsset {
  id           String   @id @default(cuid())
  fileName     String
  storagePath  String   @unique
  url          String
  thumbUrl     String
  mimeType     String
  sizeBytes    Int
  width        Int?
  height       Int?
  altText      String?
  uploadedById String?
  createdAt    DateTime @default(now())

  uploadedBy AdminUser? @relation(fields: [uploadedById], references: [id])

  @@map("media_assets")
}

model Achievement {
  id        String  @id @default(cuid())
  label     String
  value     String
  suffix    String?
  icon      String?
  sortOrder Int     @default(0)
  isActive  Boolean @default(true)

  @@map("achievements")
}

model Testimonial {
  id           String   @id @default(cuid())
  customerName String
  city         String?
  eventType    String?
  quote        String
  rating       Int      @default(5)
  source       String?
  isPublished  Boolean  @default(false)
  sortOrder    Int      @default(0)
  createdAt    DateTime @default(now())

  @@map("testimonials")
}

model ContentBlock {
  id        String           @id @default(cuid())
  key       String           @unique
  page      String
  label     String
  type      ContentBlockType @default(TEXT)
  value     String           @default("")
  updatedAt DateTime         @updatedAt

  @@index([page])
  @@map("content_blocks")
}

model Enquiry {
  id           String        @id @default(cuid())
  reference    String        @unique
  kind         EnquiryKind   @default(EVENT)
  name         String
  phone        String
  email        String?
  serviceId    String?
  serviceLabel String?
  eventDate    DateTime?
  cityVenue    String?
  guestCount   String?
  budgetRange  String?
  message      String?
  sourcePage   String?
  status       EnquiryStatus @default(NEW)
  adminNotes   String?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  service Service?                @relation(fields: [serviceId], references: [id])
  history EnquiryStatusHistory[]

  @@index([status, createdAt])
  @@map("enquiries")
}

model EnquiryStatusHistory {
  id          String        @id @default(cuid())
  enquiryId   String
  status      EnquiryStatus
  note        String?
  changedById String?
  createdAt   DateTime      @default(now())

  enquiry   Enquiry    @relation(fields: [enquiryId], references: [id], onDelete: Cascade)
  changedBy AdminUser? @relation(fields: [changedById], references: [id])

  @@map("enquiry_status_history")
}
```

**Important:** Testimonials are hidden site-wide unless `isPublished = true` exists.
Achievements section is hidden unless an active achievement exists.
Featured Work section is hidden unless an active portfolio event exists.
These empty states are a product rule, not a bug.

---

## 7. DESIGN SYSTEM IMPLEMENTATION

`app/assets/css/main.css`:

```css
@import "tailwindcss";

@theme {
  --color-gold-50:  #FBF7ED;
  --color-gold-100: #F7EFD9;
  --color-gold-200: #EEDFB4;
  --color-gold-300: #E3C87E;
  --color-gold-400: #D4B05F;
  --color-gold-500: #C9A24B;
  --color-gold-600: #AF8838;
  --color-gold-700: #8C6B2F;
  --color-gold-800: #6B5126;
  --color-gold-900: #4E3C1E;

  --color-ink-950: #080808;
  --color-ink-900: #0E0E0E;
  --color-ink-800: #171715;
  --color-ink-700: #22221F;
  --color-ink-600: #2E2E2A;

  --color-ivory-50:  #FBF9F4;
  --color-ivory-100: #F7F3EA;
  --color-ivory-200: #EFE9DB;

  --color-stone-400: #A39C8F;
  --color-stone-500: #8A8378;
  --color-stone-600: #6B655C;

  --color-success: #2F7D4F;
  --color-danger:  #B3352C;
  --color-warning: #B7791F;
  --color-whatsapp:#25D366;

  --font-display: "Playfair Display", Georgia, serif;
  --font-sans:    "Inter", system-ui, sans-serif;

  --radius-xs: 2px;
  --ease-luxe: cubic-bezier(0.22, 1, 0.36, 1);
}
```

**Buttons**
- Primary: gold gradient bg, `ink-900` text, 2px radius, hover brightens + 1px lift
- Secondary: transparent, 1px `gold-600` border, gold text, hover fills gold
- Ghost: text + arrow, hover letter-spacing grows 0.02em
- WhatsApp: `#25D366` bg, white text — only for WhatsApp actions

**Every interactive element** has a visible `focus-visible` ring (2px gold-500,
offset 2px) and a minimum 44×44px touch target.

---

## 8. API STANDARDS

Response envelope (identical to prior project conventions):

```ts
// Success
{ success: true, data: unknown }

// Error
{ success: false, error: "Human readable message" }
```

Status codes: 200 GET/PUT · 201 POST created · 204 DELETE · 400 validation ·
401 unauthenticated · 403 wrong role · 404 not found · 409 conflict ·
429 rate limited · 500 unexpected.

Every handler:

```ts
export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0].message })
    }
    // business logic
    return { success: true, data: result }
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error) throw error
    console.error("[API]", error)
    throw createError({ statusCode: 500, statusMessage: "An unexpected error occurred" })
  }
})
```

**Auth guard** (`server/utils/auth.ts`) — used by every `/api/admin/*` route:

```ts
export async function requireAdmin(event: H3Event, minRole: "ADMIN" | "EDITOR" = "EDITOR") {
  const supabaseUser = await serverSupabaseUser(event)
  if (!supabaseUser) throw createError({ statusCode: 401, statusMessage: "Unauthorized" })

  const admin = await prisma.adminUser.findUnique({
    where: { supabaseId: supabaseUser.id },
  })
  if (!admin || !admin.isActive) {
    throw createError({ statusCode: 403, statusMessage: "Forbidden" })
  }
  if (minRole === "ADMIN" && admin.role !== "ADMIN") {
    throw createError({ statusCode: 403, statusMessage: "Admin access required" })
  }
  return admin
}
```

- Public GET routes may be cached (`swr`), admin routes never.
- All list endpoints paginate (`?page=&limit=`), max limit 100.
- All user-supplied strings are trimmed; rich text is sanitised before storage.

---

## 9. ENQUIRY REFERENCE FORMAT

```
ME-YYYY-0001      e.g. ME-2026-0042
```

Generated server-side on creation: count of enquiries in the current calendar
year + 1, zero-padded to 4. Retry once on unique-constraint collision.
The reference is shown to the customer, included in emails, and used by the
team in WhatsApp follow-ups.

---

## 10. MEDIA & UPLOAD RULES

```
Bucket        media (public read)
Path          images/{yyyy}/{mm}/{uuid}.webp
Thumbpath     images/{yyyy}/{mm}/{uuid}-thumb.webp
Video         never uploaded — YouTube / Vimeo / Instagram URL only
```

**Accepted uploads:** JPG, PNG, WebP · max 10 MB per file.
HEIC is rejected with a clear message (server-side libheif support is unreliable).

**Pipeline (sharp, server-side, runs before storage):**
1. Sniff magic bytes (never trust extension or MIME header)
2. Re-encode to WebP to strip EXIF and embedded payloads
3. Full: max width 2000px, quality 82, withoutEnlargement
4. Thumb: max width 800px, quality 78
5. Store both, record width/height/altText in `media_assets`

**Deletion:** check `portfolio_images`, `portfolio_events.cover_image_url`,
`services.hero_image_url`, `content_blocks.value` for usage first. If in use,
refuse and list where it is used.

**Video URL parsing:** derive `{ provider, videoId }` for youtube.com /
youtu.be / shorts, vimeo.com, instagram.com/reel. Render via click-to-load
facade (thumbnail + play button) — never an autoloading iframe.

---

## 11. EMAIL & WHATSAPP TEMPLATES

### Email — team notification
```
Subject: New enquiry {reference} — {serviceLabel or "General"}
Body:    Reference, name, phone, email, service, event date, city/venue,
         guest count, budget range, message, source page, submitted at.
         Link: {SITE_URL}/admin/enquiries/{id}
```

### Email — customer acknowledgement (only if email provided)
```
Subject: We've received your enquiry — Mittal Events
Body:    Dear {name}, thank you. Your reference is {reference}.
         Our team will contact you on WhatsApp or phone within
         {enquiryAutoReplyDays} working day(s).
         Summary of what you shared.
         Signature: Mittal Events · {primaryPhone} · {publicEmail}
```

### WhatsApp deep link
```
https://wa.me/{digits}?text={encodeURIComponent(message)}
```
Messages:
- Floating button: "Hi Mittal Events, I'd like to plan an event."
- Service page: "Hi Mittal Events, I'm interested in {service name}."
- After enquiry: "Hi Mittal Events, I just submitted an enquiry. Ref: {reference}."
- Admin → customer: "Hi {name}, this is Mittal Events regarding your enquiry {reference}."

All numbers and the default message come from `site_settings` — never hardcoded.

---

## 12. ADMIN PANEL STANDARDS

- White surfaces, ink text, gold accents only for primary actions and active nav.
- Sidebar: Dashboard · Enquiries · Portfolio · Services · Testimonials ·
  Achievements · Media · Content · Settings.
- Every list: search, filter, empty state, skeleton while loading.
- Every save: inline validation, success toast, disabled button while saving.
- Destructive actions always require a confirmation dialog naming the item.
- Status changes on enquiries append to `enquiry_status_history` automatically.
- New enquiries are visually flagged (gold dot + count in the sidebar).
- The panel must be usable on a phone (sidebar collapses to a drawer).

**Content editing UI** is schema-driven from `content_blocks`: the admin sees a
grouped form ("Home", "About", "Footer") with human labels — never raw keys.

---

## 13. SEO STANDARDS

- One `<h1>` per page; heading order never skips levels.
- Every page sets title, description, canonical, OG and Twitter meta.
  Titles are DB-driven with sensible fallbacks.
- JSON-LD: `LocalBusiness` (site-wide), `BreadcrumbList`, `Service` (service
  pages), `ImageGallery` (portfolio detail). No fake review markup — review
  schema is added only when genuine testimonials exist.
- `sitemap.xml` generated from services + active portfolio + static routes.
- `robots.txt` disallows `/admin`.
- URL pattern: `/services/{slug}`, `/portfolio/{slug}` — kebab-case, stable.
  Slugs are editable in admin with a warning that changing them breaks links.

---

## 14. PERFORMANCE & CACHING

```
routeRules:
  "/"                → { swr: 60 }
  "/services/**"     → { swr: 60 }
  "/portfolio/**"    → { swr: 60 }
  "/admin/**"        → { ssr: false }   // excluded from crawl via robots.txt
  "/api/admin/**"    → { cache: false }
```

All admin mutations call `purgePublicCache()` (`server/utils/cache.ts`),
which clears the Nitro cache namespace so edits appear immediately.

Targets: LCP < 2.5s on 4G, CLS < 0.1, Lighthouse mobile ≥ 90,
JS payload < 180KB gzip on public pages.

Images: `<NuxtImg>` with `format="webp"`, explicit `width/height`, `loading="lazy"`
below the fold, `fetchpriority="high"` on the hero only.

---

## 15. SECURITY

- `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` are server-only. Never in
  `runtimeConfig.public`.
- Env vars validated with Zod at boot (`server/plugins/env.ts`) — fail fast.
- Public `POST /api/enquiries`: honeypot field + per-IP rate limit
  (5 per 10 min, 20 per day) + optional Cloudflare Turnstile (env-gated).
- All admin APIs enforce `requireAdmin()`; client middleware is UX only.
- Rich text sanitised on write (`sanitize-html`, allow-list) to prevent stored XSS.
- Uploads re-encoded through sharp; original bytes never stored.
- Security headers via route rules: `X-Content-Type-Options`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`,
  HSTS, and a CSP allowing `self`, Google Fonts (if any), YouTube/Vimeo/
  Instagram frames, GA4 and Cloudflare Turnstile.
- Never log passwords, tokens or full phone numbers/emails in server logs.

---

## 16. DEPLOYMENT

```
Hostinger Node.js hosting (Node 22 LTS) + Cloudflare DNS
Build locally: pnpm build  → upload .output/ (or GitHub deploy)
Start command: node .output/server/index.mjs
Nitro preset: node-server
Migrations:    pnpm prisma migrate deploy
```

**Resend domain verification (document now, execute at launch):**
1. Add domain `mittalevents.in` in Resend → Domains
2. Copy the provided DNS records (MX, SPF TXT, DKIM TXT, DMARC TXT)
3. Add them in Cloudflare DNS with **DNS only (grey cloud)** — proxying breaks mail
4. Wait for Resend to show "Verified"
5. Set `EMAIL_FROM="Mittal Events <notifications@mittalevents.in>"`

**Cloudflare:** proxy A/CNAME for the site only; keep mail records unproxied.
Set SSL/TLS mode to Full (strict).

---

## 17. CODING STANDARDS — NEVER BREAK

```
 1. TypeScript strict — zero `any`
 2. Composition API only (`<script setup lang="ts">`)
 3. All DB access through Prisma; no raw SQL unless justified in a comment
 4. All input validated with Zod on client AND server
 5. `<NuxtImg>`/`<NuxtPicture>` only — never raw `<img>`
 6. Every async call: try/catch + user-visible error state
 7. Every mutation: loading state, disabled control, success feedback
 8. Mobile-first CSS; verify at 375px before desktop
 9. No hardcoded business copy, numbers, links or phone numbers in components
10. Never log secrets or personal data
11. Dates stored UTC, rendered in IST (`Asia/Kolkata`)
12. Phone numbers stored as `+91XXXXXXXXXX`; WhatsApp links use digits only
13. File names kebab-case · components PascalCase · variables camelCase
14. Icons from `@lucide/vue`
15. New public pages ship with SEO meta and a sitemap entry in the same PR
16. A feature is not done until its empty state, loading state and error state exist
```

---

## 18. CONTENT INTEGRITY RULES (non-negotiable)

1. **Never fabricate** years of experience, event counts, client counts, awards,
   cities served or testimonials. Sections with no real data stay hidden.
2. **Never present stock photography as a past Mittal Events event.**
   Stock may be used only as atmosphere, with neutral captions.
3. Testimonials render only when `isPublished = true`.
4. Achievements render only when at least one active record exists.
5. Portfolio renders only genuine events uploaded by the client.
6. Any placeholder used at launch is tracked in `docs/mittal-events/placeholders.md`
   (created during REQ-024) and removable through the Admin Panel without a
   code change.

---

## 19. OPEN ITEMS REQUIRING CLIENT CONFIRMATION

| # | Item | Current assumption | Where it lives |
|---|---|---|---|
| 1 | Domain | `mittalevents.in` (card shows `.com`) | Settings + env |
| 2 | Logo vector | JPG only → typographic wordmark fallback | Design system |
| 3 | Primary WhatsApp number | 8499898889 (temporary) | Settings |
| 4 | WhatsApp labels per number | None yet | Settings |
| 5 | Public / notification email | `info@mittalevents.com` | Settings |
| 6 | Address spelling | "Laxmigudam", "Ranga Reddy District" | Settings |
| 7 | Real achievements | None entered → section hidden | Admin → Achievements |
| 8 | Testimonials | None → section hidden | Admin → Testimonials |
| 9 | Founder photos & bios | No photos → typographic cards | Admin → Content |
| 10 | Legal entity / GST | Not GST registered | Privacy & Terms copy |
| 11 | Resend domain verification | Documented, not executed | Deployment |
| 12 | GA4 ID / GSC token | Empty → analytics inactive | Settings / env |

Until each item is confirmed, the value above is used and is editable in the
Admin Panel. Nothing in this list may be hardcoded into components.
