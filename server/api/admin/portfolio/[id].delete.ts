import { createError, getRouterParam } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** DELETE /api/admin/portfolio/[id] (REQ-017) — ADMIN only; gallery cascades. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const id = getRouterParam(event, 'id') ?? ''
    const existing = await prisma.portfolioEvent.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Portfolio event not found' })
    }

    await prisma.portfolioEvent.delete({ where: { id } })
    return { success: true, data: { id } }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] DELETE /api/admin/portfolio/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
