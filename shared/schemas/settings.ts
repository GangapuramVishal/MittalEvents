import { z } from 'zod'
import { emailSchema, optionalText } from './enquiry'
import { optionalUrl } from './service'

/**
 * Admin site-settings schema (REQ-018). Shared by the settings page
 * (client validation) and PUT /api/admin/settings (server validation).
 * Turnstile keys are environment variables only and deliberately absent.
 */

/** Loose phone check: optional +, digits, spaces, dashes, parentheses; ≥7 digits. */
const phoneNumberSchema = z
  .string()
  .trim()
  .min(3, 'Phone number is too short')
  .max(20, 'Phone number must not exceed 20 characters')
  .refine(
    val => /^\+?[\d\s()-]+$/.test(val) && val.replace(/\D/g, '').length >= 7,
    'Enter a valid phone number',
  )

export const phoneRefSchema = z.object({
  number: phoneNumberSchema,
  label: z.string().trim().min(1, 'Label is required').max(60, 'Label must not exceed 60 characters'),
})

const optionalPhoneRefList = z
  .union([z.array(phoneRefSchema), z.null(), z.undefined()])
  .optional()
  .transform(val => val ?? [])
  .pipe(z.array(phoneRefSchema).max(10, 'Too many numbers'))

export const siteSettingsUpdateSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required').max(120, 'Must not exceed 120 characters'),
  tagline: z.string().trim().min(1, 'Tagline is required').max(200, 'Must not exceed 200 characters'),
  primaryPhone: phoneNumberSchema,
  phoneNumbers: optionalPhoneRefList,
  whatsappNumbers: optionalPhoneRefList,
  publicEmail: emailSchema,
  notificationEmail: emailSchema,
  addressLine: optionalText(300),
  city: optionalText(120),
  state: optionalText(120),
  pincode: optionalText(20),
  mapEmbedUrl: optionalUrl(2048),
  serviceArea: optionalText(500),
  instagramUrl: optionalUrl(2048),
  facebookUrl: optionalUrl(2048),
  youtubeUrl: optionalUrl(2048),
  whatsappDefaultMessage: optionalText(500),
  enquiryAutoReplyDays: z
    .number()
    .int('Auto-reply days must be a whole number')
    .min(0, 'Auto-reply days cannot be negative')
    .max(30, 'Auto-reply days must not exceed 30'),
  // Empty = analytics inactive (REQ-020 resolves DB value first, then env).
  gaMeasurementId: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' ? val.trim() : ''))
    .pipe(
      z.union([
        z.literal('').transform((): string | null => null),
        z.string().max(32, 'Measurement ID must not exceed 32 characters')
          .refine(val => /^G-[A-Z0-9]+$/i.test(val), 'Must look like G-XXXXXXXXXX (or leave empty)'),
      ]),
    ),
  gscVerification: optionalText(200),
})

export type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>
