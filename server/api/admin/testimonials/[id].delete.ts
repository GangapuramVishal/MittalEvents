import { createError, getRouterParam } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** DELETE /api/admin/testimonials/[id] (REQ-017) — ADMIN only. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const id = getRouterParam(event, 'id') ?? ''
    const existing = await prisma.testimonial.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Testimonial not found' })
    }

    await prisma.testimonial.delete({ where: { id } })
    return { success: true, data: { id } }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] DELETE /api/admin/testimonials/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
