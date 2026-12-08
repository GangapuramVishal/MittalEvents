import { z } from 'zod'
import { BUDGET_RANGE_VALUES } from '../constants/enquiry'

/**
 * Zod schema for enquiry submission validation.
 * Matches the EnquiryFormData structure emitted by the EnquiryWizard.
 */
export const enquirySchema = z.object({
  kind: z.enum(['EVENT', 'GENERAL']),

  service: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Invalid service identifier')
    .optional()
    .transform(val => val || null),

  serviceLabel: z.string().optional(),

  serviceId: z.string().cuid('Invalid service ID').optional(),

  eventDate: z
    .string()
    .trim()
    .optional()
    .refine(val => !val || new Date(val) > new Date(), 'Event date must be in the future')
    .transform(val => val || null),

  cityVenue: z
    .string()
    .trim()
    .min(1, 'City/venue is required')
    .transform(val => val),

  guestCount: z
    .string()
    .trim()
    .optional()
    .transform(val => val || null),

  budgetRange: z
    .string()
    .refine(
      val => BUDGET_RANGE_VALUES.includes(val),
      'Invalid budget range',
    )
    .optional()
    .transform(val => val || null),

  message: z
    .string()
    .trim()
    .max(800, 'Message must not exceed 800 characters')
    .optional()
    .transform(val => val || null),

  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must not exceed 60 characters'),

  phone: z
    .string()
    .trim()
    .refine(
      val => /^\+91\s?\d{10}$/.test(val),
      'Phone must be in format +91 followed by 10 digits (e.g. +919000000000)',
    )
    .transform(val => {
      const digits = val.replace(/\D/g, '')
      return `+91${digits.slice(-10)}`
    }),

  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .optional()
    .transform(val => val || undefined),

  consent: z.boolean().refine(val => val === true, 'Consent is required'),

  honeypot: z.string().trim().default('').refine(
    val => val === '',
    'honeypot field must be empty',
  ),
})

export type EnquirySchema = z.infer<typeof enquirySchema>