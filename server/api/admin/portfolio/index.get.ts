import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/portfolio (REQ-017) — all events incl. inactive, admin order. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const events = await prisma.portfolioEvent.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        title: true,
        slug: true,
        city: true,
        coverImageUrl: true,
        isFeatured: true,
        isActive: true,
        sortOrder: true,
        service: { select: { id: true, name: true, slug: true } },
      },
    })

    return { success: true, data: events }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/portfolio', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
