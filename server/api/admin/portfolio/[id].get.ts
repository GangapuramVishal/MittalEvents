import { createError, getRouterParam } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/portfolio/[id] (REQ-017) — one event + gallery. 404 unknown. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id') ?? ''
    const portfolioEvent = await prisma.portfolioEvent.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        slug: true,
        serviceId: true,
        city: true,
        eventDate: true,
        summary: true,
        description: true,
        coverImageUrl: true,
        isFeatured: true,
        isActive: true,
        sortOrder: true,
        images: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true, url: true, thumbUrl: true, caption: true,
            kind: true, videoProvider: true, videoId: true, sortOrder: true,
          },
        },
      },
    })
    if (!portfolioEvent) {
      throw createError({ statusCode: 404, statusMessage: 'Portfolio event not found' })
    }

    return { success: true, data: portfolioEvent }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/portfolio/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
