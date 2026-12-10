import { createError, getRouterParam } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/**
 * DELETE /api/admin/services/[id] (REQ-017) — ADMIN only (REQ-013 role
 * rule). 409 when the service is still referenced (portfolio events or
 * enquiries), so content is never silently orphaned.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const id = getRouterParam(event, 'id') ?? ''
    const existing = await prisma.service.findUnique({ where: { id }, select: { id: true, name: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Service not found' })
    }

    try {
      await prisma.service.delete({ where: { id } })
    } catch (error) {
      if (
        typeof error === 'object' && error !== null &&
        'code' in error && (error as { code: unknown }).code === 'P2003'
      ) {
        throw createError({
          statusCode: 409,
          statusMessage: `"${existing.name}" is still used by portfolio events or enquiries and cannot be deleted`,
        })
      }
      throw error
    }

    return { success: true, data: { id } }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] DELETE /api/admin/services/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
