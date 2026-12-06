import { prisma } from '../../utils/prisma'
import { getQuery } from 'h3'

const DEFAULT_LIMIT = 24
const MAX_LIMIT = 100

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const where: Record<string, unknown> = { isActive: true }
    if (query.service) {
      // Accept either a service slug (public) or a cuid (legacy admin usage)
      where.service = { slug: String(query.service) }
    }

    const page = Math.max(parsePage(query.page, 1), 1)
    const limit = Math.min(Math.max(parsePage(query.limit, DEFAULT_LIMIT), 1), MAX_LIMIT)

    const [total, events] = await Promise.all([
      prisma.portfolioEvent.count({ where }),
      prisma.portfolioEvent.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          city: true,
          eventDate: true,
          coverImageUrl: true,
          isFeatured: true,
          service: { select: { id: true, name: true, slug: true } },
        },
      }),
    ])

    return {
      success: true,
      data: events,
      meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/portfolio', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

function parsePage(value: unknown, fallback = 1): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}
