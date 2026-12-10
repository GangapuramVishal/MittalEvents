import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** GET /api/admin/content-blocks (REQ-017) — every block, grouped client-side by page. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const blocks = await prisma.contentBlock.findMany({
      orderBy: [{ page: 'asc' }, { key: 'asc' }],
      select: {
        key: true,
        page: true,
        label: true,
        type: true,
        value: true,
        updatedAt: true,
      },
    })

    return { success: true, data: blocks }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/content-blocks', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
