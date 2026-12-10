import { z } from 'zod'
import { optionalText } from './enquiry'

/**
 * Admin testimonial / achievement / content-block schemas (REQ-017),
 * shared by the admin UI and the /api/admin/* routes.
 */

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2, 'Customer name must be at least 2 characters').max(120, 'Must not exceed 120 characters'),
  city: optionalText(120),
  eventType: optionalText(120),
  quote: z.string().trim().min(1, 'Quote is required').max(1000, 'Quote must not exceed 1000 characters'),
  rating: z.number().int('Rating must be a whole number').min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  source: optionalText(255),
  isPublished: z.boolean(),
  sortOrder: z.number().int('Sort order must be a whole number').min(0).max(10000),
})

export type TestimonialInput = z.infer<typeof testimonialSchema>

export const achievementSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(120, 'Label must not exceed 120 characters'),
  value: z.string().trim().min(1, 'Value is required').max(60, 'Value must not exceed 60 characters'),
  suffix: optionalText(30),
  icon: optionalText(60),
  sortOrder: z.number().int('Sort order must be a whole number').min(0).max(10000),
  isActive: z.boolean(),
})

export type AchievementInput = z.infer<typeof achievementSchema>

/**
 * Content-block edit: only `value` is editable from the admin UI.
 * Key/page/label/type are fixed by the seed and never change here.
 */
export const contentBlockUpdateSchema = z.object({
  value: z.string().max(50000, 'Content must not exceed 50000 characters'),
})

export type ContentBlockUpdateInput = z.infer<typeof contentBlockUpdateSchema>
