import { createError, getRouterParam, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { achievementSchema } from '../../../../shared/schemas/content'

/** PUT /api/admin/achievements/[id] (REQ-017) — 400 · 404. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const parsed = achievementSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }

    const id = getRouterParam(event, 'id') ?? ''
    const existing = await prisma.achievement.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Achievement not found' })
    }

    const updated = await prisma.achievement.update({ where: { id }, data: parsed.data })
    return { success: true, data: updated }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/achievements/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
