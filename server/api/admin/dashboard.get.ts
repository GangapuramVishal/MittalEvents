import { createError } from 'h3'
import { requireAdmin } from '../../utils/auth'
import { prisma } from '../../utils/prisma'

/**
 * GET /api/admin/dashboard (REQ-015)
 *
 * Live counts for the admin dashboard stat cards plus the 10 most recent
 * enquiries (newest first). "Today" is the current calendar day in IST
 * (Asia/Kolkata); dates are stored UTC per steering.md §17.
 * 401 unauthenticated · 403 not an active admin (via requireAdmin).
 * Response envelope per steering.md §8.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const startOfTodayIst = getStartOfTodayIst()

    const [
      newEnquiriesToday,
      totalEnquiries,
      activeServices,
      publishedPortfolioEvents,
      recentEnquiries,
    ] = await Promise.all([
      prisma.enquiry.count({ where: { createdAt: { gte: startOfTodayIst } } }),
      prisma.enquiry.count(),
      prisma.service.count({ where: { isActive: true } }),
      prisma.portfolioEvent.count({ where: { isActive: true } }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          reference: true,
          name: true,
          status: true,
          createdAt: true,
        },
      }),
    ])

    return {
      success: true,
      data: {
        newEnquiriesToday,
        totalEnquiries,
        activeServices,
        publishedPortfolioEvents,
        recentEnquiries,
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/dashboard', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

/**
 * Start of the current IST calendar day, as a UTC Date.
 * IST is fixed UTC+05:30 (no DST), so offset arithmetic is exact.
 */
function getStartOfTodayIst(): Date {
  const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000
  const DAY_MS = 24 * 60 * 60 * 1000
  const istNowMs = Date.now() + IST_OFFSET_MS
  const istDayStartMs = Math.floor(istNowMs / DAY_MS) * DAY_MS
  return new Date(istDayStartMs - IST_OFFSET_MS)
}
