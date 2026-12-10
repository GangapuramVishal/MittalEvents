import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/**
 * GET /api/admin/services (REQ-017) — all services incl. inactive,
 * ordered for the admin table, with mapped capability ids.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        heroImageUrl: true,
        isActive: true,
        sortOrder: true,
        capabilities: { select: { capabilityId: true } },
      },
    })

    return {
      success: true,
      data: services.map(service => ({
        id: service.id,
        name: service.name,
        slug: service.slug,
        heroImageUrl: service.heroImageUrl,
        isActive: service.isActive,
        sortOrder: service.sortOrder,
        capabilityIds: service.capabilities.map(c => c.capabilityId),
      })),
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/services', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
