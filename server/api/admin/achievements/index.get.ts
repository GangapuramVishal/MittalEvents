import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/achievements (REQ-017) — all incl. inactive, admin order. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const achievements = await prisma.achievement.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    })

    return { success: true, data: achievements }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/achievements', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
