import { createError, readBody, setResponseStatus } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { capabilitySchema } from '../../../../shared/schemas/service'

/** POST /api/admin/capabilities (REQ-017) — 201 created · 400 validation. */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const parsed = capabilitySchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }

    const created = await prisma.capability.create({ data: parsed.data })
    setResponseStatus(event, 201)
    return { success: true, data: created }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] POST /api/admin/capabilities', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
