import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/testimonials (REQ-017) — all incl. unpublished, admin order. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    return { success: true, data: testimonials }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/testimonials', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
