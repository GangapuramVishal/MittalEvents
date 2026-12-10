import { createError } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/**
 * GET /api/admin/settings (REQ-018) — ADMIN only.
 * JSON number lists may historically be stored as strings (seed);
 * normalised to arrays here, mirroring /api/settings/public.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const setting = await prisma.siteSetting.findFirst()
    if (!setting) {
      throw createError({ statusCode: 404, statusMessage: 'Site settings not found' })
    }

    return {
      success: true,
      data: {
        ...setting,
        phoneNumbers: normalizeJson(setting.phoneNumbers),
        whatsappNumbers: normalizeJson(setting.whatsappNumbers),
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/settings', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

function normalizeJson(val: unknown): unknown {
  if (val === null || val === undefined) return null
  if (typeof val === 'string') {
    try { return JSON.parse(val) } catch { return null }
  }
  return val
}
