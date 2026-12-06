import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const setting = await prisma.siteSetting.findFirst()
    if (!setting) {
      throw createError({ statusCode: 404, statusMessage: 'Site settings not found' })
    }
    // Normalize JSON fields that may be stored as strings
    const normalizeJson = (val: unknown) => {
      if (val === null || val === undefined) return null
      if (typeof val === 'string') {
        try { return JSON.parse(val) } catch { return null }
      }
      return val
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
    console.error('[API] /api/settings/public', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})