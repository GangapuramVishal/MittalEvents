import { createError, getRouterParam, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { contentBlockUpdateSchema } from '../../../../shared/schemas/content'

/**
 * PUT /api/admin/content-blocks/[key] (REQ-017) — update one block's value.
 * Key/page/label/type are immutable here. 400 validation · 404 unknown key.
 * Public pages read content_blocks on every request (no cache), so edits
 * reflect site-wide immediately without a deploy.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const parsed = contentBlockUpdateSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }

    const key = decodeURIComponent(getRouterParam(event, 'key') ?? '')
    const existing = await prisma.contentBlock.findUnique({
      where: { key },
      select: { key: true },
    })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Content block not found' })
    }

    const updated = await prisma.contentBlock.update({
      where: { key },
      data: { value: parsed.data.value },
      select: {
        key: true,
        page: true,
        label: true,
        type: true,
        value: true,
        updatedAt: true,
      },
    })

    return { success: true, data: updated }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/content-blocks/[key]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
