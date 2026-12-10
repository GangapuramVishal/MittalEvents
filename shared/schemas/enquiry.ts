import { z } from 'zod'
import { BUDGET_RANGE_VALUES } from '../constants/enquiry'

/**
 * Shared field schemas for the enquiry form.
 * Used by BOTH the client wizard (per-step validation) and the server
 * (POST /api/enquiries) so frontend and backend rules cannot drift apart.
 */

/**
 * Normalise an Indian mobile number to `+91XXXXXXXXXX`.
 * Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX,
 * with optional spaces / hyphens / parentheses. Rejects anything with
 * letters or a number that is not a 10-digit Indian mobile (starts 6–9).
 * Returns null when the value is not a valid Indian mobile number.
 */
export function normalizeIndianPhone(value: string): string | null {
  const cleaned = value.trim().replace(/[\s()-]/g, '')
  const match = cleaned.match(/^(?:\+91|91|0)?([6-9]\d{9})$/)
  return match?.[1] ? `+91${match[1]}` : null
}

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name must not exceed 60 characters')
  .refine(val => /\p{L}/u.test(val), 'Name must contain letters')

export const phoneSchema = z
  .string()
  .trim()
  .refine(
    val => normalizeIndianPhone(val) !== null,
    'Enter a valid 10-digit mobile number (e.g. +91 98765 43210)',
  )
  .transform(val => normalizeIndianPhone(val) as string)

export const emailSchema = z
  .string()
  .trim()
  .max(254, 'Email must not exceed 254 characters')
  .pipe(z.email('Enter a valid email address (e.g. you@example.com)'))

export const cityVenueSchema = z
  .string()
  .trim()
  .min(1, 'City/venue is required')
  .max(200, 'City/venue must not exceed 200 characters')

export const messageSchema = z
  .string()
  .trim()
  .min(1, 'Please write a message describing your event')
  .max(800, 'Message must not exceed 800 characters')

export const guestCountSchema = z
  .string()
  .trim()
  .refine(val => /^\d+$/.test(val), 'Guest count must be a whole number')
  .refine(
    val => {
      const n = Number(val)
      return Number.isInteger(n) && n >= 1 && n <= 100000
    },
    'Guest count must be between 1 and 100,000',
  )
  .transform(val => String(Number(val)))

/** Optional trimmed string: accepts null/undefined/'' (what the wizard sends for empty fields). */
export function optionalText(max?: number) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((val) => {
      const trimmed = typeof val === 'string' ? val.trim() : ''
      return trimmed === '' ? null : trimmed
    })
    .pipe(
      max
        ? z.string().max(max, `Must not exceed ${max} characters`).nullable()
        : z.string().nullable(),
    )
}

export const enquirySchema = z.object({
  kind: z.enum(['EVENT', 'GENERAL']),

  service: z
    .union([z.string().trim(), z.null(), z.undefined()])
    .optional()
    .transform(val => val || null)
    .pipe(z.union([z.string().refine(v => /^[a-z0-9-]+$/.test(v), 'Invalid service identifier'), z.null()])),

  serviceLabel: optionalText(120),

  serviceId: z
    .union([z.string().refine(v => /^[A-Za-z0-9_-]{8,64}$/.test(v), 'Invalid service ID'), z.null(), z.undefined()])
    .optional()
    .transform(val => val || null),

  // Date-only strings ("YYYY-MM-DD" from <input type="date">) must be
  // compared by calendar day — comparing against `new Date()` rejects
  // "today" because midnight is already in the past.
  eventDate: z
    .union([z.string().trim(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' && val.trim() !== '' ? val.trim() : null))
    .refine(val => val === null || /^\d{4}-\d{2}-\d{2}$/.test(val), 'Event date must be a valid date')
    .refine(
      val => val === null || val >= new Date().toISOString().split('T')[0]!,
      'Event date cannot be in the past',
    ),

  cityVenue: cityVenueSchema,

  guestCount: z
    .union([z.string().trim(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' && val.trim() !== '' ? val.trim() : null))
    .pipe(z.union([guestCountSchema, z.null()])),

  budgetRange: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' && val.trim() !== '' ? val.trim() : null))
    .pipe(
      z
        .union([
          z.string().refine(v => BUDGET_RANGE_VALUES.includes(v), 'Invalid budget range'),
          z.null(),
        ]),
    ),

  message: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => {
      const trimmed = typeof val === 'string' ? val.trim() : ''
      return trimmed === '' ? null : trimmed
    })
    .pipe(
      z
        .string()
        .max(800, 'Message must not exceed 800 characters')
        .nullable(),
    ),

  name: nameSchema,

  phone: phoneSchema,

  email: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' && val.trim() !== '' ? val.trim() : null))
    .pipe(z.union([emailSchema, z.null()])),

  consent: z.boolean().refine(val => val === true, 'Consent is required'),

  honeypot: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' ? val.trim() : ''))
    .refine(val => val === '', 'honeypot field must be empty'),
})

export type EnquirySchema = z.infer<typeof enquirySchema>

/**
 * Admin enquiry update (REQ-016): status change + admin notes.
 * Used by PUT /api/admin/enquiries/[id] (server) and the admin detail
 * page (client). Transition legality is enforced server-side against
 * ENQUIRY_STATUS_TRANSITIONS; this schema only checks shape.
 */
export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(
    ['NEW', 'CONTACTED', 'QUOTATION_SENT', 'FINALISED', 'COMPLETED', 'LOST'],
    { message: 'Invalid enquiry status' },
  ),
  adminNotes: optionalText(2000),
})

export type AdminEnquiryUpdate = z.infer<typeof adminEnquiryUpdateSchema>
