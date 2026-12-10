import { createError, getQuery } from 'h3'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

const DEFAULT_LIMIT = 24
const MAX_LIMIT = 100

/**
 * GET /api/admin/media?page=&limit=&search= (REQ-014)
 *
 * Paginated media library list, newest first, searchable by file name.
 * 200 { success: true, data: { items, total, page, limit, totalPages } }
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const query = getQuery(event)
    const page = Math.max(parsePositiveInt(query.page, 1), 1)
    const limit = Math.min(
      Math.max(parsePositiveInt(query.limit, DEFAULT_LIMIT), 1),
      MAX_LIMIT,
    )
    const search = String(query.search ?? query.q ?? '').trim().slice(0, 200)

    const where: Prisma.MediaAssetWhereInput = search
      ? { fileName: { contains: search, mode: 'insensitive' } }
      : {}

    const [total, items] = await Promise.all([
      prisma.mediaAsset.count({ where }),
      prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ])

    return {
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/media', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'An unexpected error occurred',
    })
  }
})

function parsePositiveInt(value: unknown, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}
