import { z } from 'zod'
import { slugSchema } from './service'
import { optionalText } from './enquiry'

/**
 * Admin portfolio schemas (REQ-017), shared by the admin UI and the
 * /api/admin/portfolio routes.
 *
 * Gallery images: uploaded media (IMAGE) or an external video page URL
 * (VIDEO_EMBED — YouTube/Vimeo/Instagram). Video URLs are parsed to
 * { provider, videoId } server-side per steering.md §10.
 */

const httpUrl = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .max(2048, 'URL must not exceed 2048 characters')
  .refine(val => /^https?:\/\//i.test(val), 'Must be a full URL starting with http:// or https://')

const optionalHttpUrl = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform(val => (typeof val === 'string' ? val.trim() : ''))
  .pipe(z.union([z.literal('').transform(() => null), httpUrl]))

export const portfolioImageInputSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('IMAGE'),
    url: httpUrl,
    thumbUrl: optionalHttpUrl,
    caption: optionalText(255),
  }),
  z.object({
    kind: z.literal('VIDEO_EMBED'),
    videoUrl: httpUrl,
    caption: optionalText(255),
  }),
])

export type PortfolioImageInput = z.infer<typeof portfolioImageInputSchema>

export const portfolioEventSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(160, 'Title must not exceed 160 characters'),
  slug: slugSchema,
  serviceId: z
    .union([z.string().trim(), z.null(), z.undefined()])
    .optional()
    .transform(val => val || null),
  city: optionalText(120),
  eventDate: z
    .union([z.string().trim(), z.null(), z.undefined()])
    .optional()
    .transform(val => (typeof val === 'string' && val.trim() !== '' ? val.trim() : null))
    .pipe(
      z.union([
        z.literal(null),
        z.string().refine(val => /^\d{4}-\d{2}-\d{2}$/.test(val), 'Event date must be a valid date'),
      ]),
    ),
  summary: optionalText(500),
  description: optionalText(10000),
  coverImageUrl: optionalHttpUrl,
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number().int('Sort order must be a whole number').min(0).max(10000),
  images: z.array(portfolioImageInputSchema).max(50, 'Too many gallery items'),
})

export type PortfolioEventInput = z.infer<typeof portfolioEventSchema>
