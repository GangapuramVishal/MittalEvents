import { createError, getQuery } from 'h3'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { isEnquiryStatus } from '../../../../shared/constants/enquiry'
import type { EnquiryStatus } from '../../../../shared/types'

const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

/**
 * GET /api/admin/enquiries?page=&limit=&status=&search= (REQ-016)
 *
 * Paginated enquiry list, newest first. `status` filters by lifecycle
 * status; `search` matches reference, name, phone or email.
 * 200 { success: true, data: { items, total, page, limit, totalPages } }
 * 400 on an invalid status filter · 401/403 via requireAdmin.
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
    const statusParam = String(query.status ?? '').trim()

    if (statusParam && !isEnquiryStatus(statusParam)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid status filter' })
    }

    const conditions: Prisma.EnquiryWhereInput[] = []
    if (statusParam) conditions.push({ status: statusParam as EnquiryStatus })
    if (search) {
      conditions.push({
        OR: [
          { reference: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      })
    }
    const where: Prisma.EnquiryWhereInput = conditions.length ? { AND: conditions } : {}

    const [total, items] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          reference: true,
          name: true,
          phone: true,
          serviceLabel: true,
          status: true,
          createdAt: true,
        },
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
    console.error('[API] /api/admin/enquiries', error)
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
