import { createError, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { siteSettingsUpdateSchema } from '../../../../shared/schemas/settings'

/**
 * PUT /api/admin/settings (REQ-018) — ADMIN only.
 * Updates the site_settings singleton. Notification/public emails feed
 * enquiry alerts per-send (server/utils/email.ts reads them from DB),
 * so changes take effect without a deploy. 400 on invalid body · 404 no row.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const parsed = siteSettingsUpdateSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }
    const input = parsed.data

    const existing = await prisma.siteSetting.findFirst({ select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Site settings not found' })
    }

    const updated = await prisma.siteSetting.update({
      where: { id: existing.id },
      data: {
        businessName: input.businessName,
        tagline: input.tagline,
        primaryPhone: input.primaryPhone,
        phoneNumbers: input.phoneNumbers,
        whatsappNumbers: input.whatsappNumbers,
        publicEmail: input.publicEmail,
        notificationEmail: input.notificationEmail,
        addressLine: input.addressLine,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        mapEmbedUrl: input.mapEmbedUrl,
        serviceArea: input.serviceArea,
        instagramUrl: input.instagramUrl,
        facebookUrl: input.facebookUrl,
        youtubeUrl: input.youtubeUrl,
        whatsappDefaultMessage: input.whatsappDefaultMessage,
        enquiryAutoReplyDays: input.enquiryAutoReplyDays,
        gaMeasurementId: input.gaMeasurementId,
        gscVerification: input.gscVerification,
      },
    })

    return {
      success: true,
      data: {
        ...updated,
        phoneNumbers: updated.phoneNumbers as unknown,
        whatsappNumbers: updated.whatsappNumbers as unknown,
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/settings', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
