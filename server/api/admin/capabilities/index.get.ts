import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/capabilities (REQ-017) — all capabilities, admin order. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const capabilities = await prisma.capability.findMany({
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      select: {
        id: true,
        title: true,
        description: true,
        icon: true,
        sortOrder: true,
        isActive: true,
      },
    })

    return { success: true, data: capabilities }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/capabilities', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
