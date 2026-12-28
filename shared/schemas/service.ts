import { z } from 'zod'
import { optionalText } from './enquiry'

/**
 * Admin service + capability schemas (REQ-017).
 * Shared by the admin UI (client validation) and the /api/admin/* routes
 * (server validation is the security boundary).
 */

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters')
  .max(100, 'Slug must not exceed 100 characters')
  .refine(
    val => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
    'Slug may contain only lowercase letters, numbers and single hyphens',
  )

export const httpUrlText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must not exceed ${max} characters`)
    .refine(
      val => /^https?:\/\//i.test(val),
      'Must be a full URL starting with http:// or https://',
    )

/** Optional URL field: empty/null → null, otherwise must be an http(s) URL. */
export function optionalUrl(max: number) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' ? val.trim() : ''))
    .pipe(
      z.union([
        z.literal('').transform((): string | null => null),
        httpUrlText(max),
      ]),
    )
}

export const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120, 'Name must not exceed 120 characters'),
  slug: slugSchema,
  tagline: optionalText(160),
  shortDescription: z.string().trim().min(1, 'Short description is required').max(500, 'Must not exceed 500 characters'),
  description: z.string().trim().min(1, 'Description is required').max(10000, 'Must not exceed 10000 characters'),
  icon: optionalText(60),
  heroImageUrl: optionalUrl(2048),
  thumbnailUrl: optionalUrl(2048),
  seoTitle: optionalText(160),
  seoDescription: optionalText(320),
  isActive: z.boolean(),
  sortOrder: z.number().int('Sort order must be a whole number').min(0).max(10000),
  capabilityIds: z.array(z.string().trim().min(1)).max(20, 'Too many capabilities'),
})

export type ServiceInput = z.infer<typeof serviceSchema>

export const capabilitySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120, 'Title must not exceed 120 characters'),
  description: z.string().trim().min(1, 'Description is required').max(1000, 'Must not exceed 1000 characters'),
  icon: optionalText(60),
  sortOrder: z.number().int('Sort order must be a whole number').min(0).max(10000),
  isActive: z.boolean(),
})

export type CapabilityInput = z.infer<typeof capabilitySchema>
