import { createError, getRouterParam } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/services/[id] (REQ-017) — one service for the edit form. 404 unknown. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id') ?? ''
    const service = await prisma.service.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        tagline: true,
        shortDescription: true,
        description: true,
        icon: true,
        heroImageUrl: true,
        thumbnailUrl: true,
        seoTitle: true,
        seoDescription: true,
        isActive: true,
        sortOrder: true,
        capabilities: { select: { capabilityId: true } },
      },
    })
    if (!service) {
      throw createError({ statusCode: 404, statusMessage: 'Service not found' })
    }

    return {
      success: true,
      data: { ...service, capabilityIds: service.capabilities.map(c => c.capabilityId) },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/services/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
