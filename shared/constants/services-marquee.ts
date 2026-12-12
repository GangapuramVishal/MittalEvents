/**
 * Homepage services marquee labels.
 *
 * Owner-approved (2026-12-12): these nine service names are intentionally
 * hardcoded here in the frontend rather than fetched from the database,
 * specifically for the decorative marquee strip under the hero. Everything
 * else service-related (grids, pages, structured data) remains DB-driven
 * from `services`; if a service is renamed in the Admin Panel, update this
 * list to match. No statistics, counts or event claims belong in this list.
 *
 * `icon` is a decorative emoji prefix per service (owner-requested,
 * 2026-12-12) — rendered aria-hidden in ServicesMarquee.vue.
 */
export interface MarqueeService {
  icon: string
  label: string
}

export const MARQUEE_SERVICES: readonly MarqueeService[] = [
  { icon: '💍', label: 'Weddings & Engagements' },
  { icon: '🎵', label: 'Haldi Mehendi Sangeet' },
  { icon: '🥻', label: 'Saree Functions' },
  { icon: '🎂', label: 'Birthday Celebrations' },
  { icon: '🏠', label: 'Housewarming' },
  { icon: '💼', label: 'Corporate Events' },
  { icon: '🎬', label: 'Movie Promotions' },
  { icon: '🥂', label: 'Private Parties' },
  { icon: '🎆', label: 'Festival Celebrations' },
]
