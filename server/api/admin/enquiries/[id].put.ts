import { createError, getRouterParam, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { adminEnquiryUpdateSchema } from '../../../../shared/schemas/enquiry'
import {
  ENQUIRY_STATUS_LABELS,
  getAllowedEnquiryTransitions,
} from '../../../../shared/constants/enquiry'

/** Detail shape returned after an update (mirrors GET /[id]). */
const enquiryDetailSelect = {
  id: true,
  reference: true,
  kind: true,
  name: true,
  phone: true,
  email: true,
  serviceLabel: true,
  service: { select: { id: true, name: true, slug: true } },
  eventDate: true,
  cityVenue: true,
  guestCount: true,
  budgetRange: true,
  message: true,
  sourcePage: true,
  status: true,
  adminNotes: true,
  createdAt: true,
  updatedAt: true,
  history: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      status: true,
      note: true,
      changedBy: { select: { name: true } },
      createdAt: true,
    },
  },
} as const

/**
 * PUT /api/admin/enquiries/[id] (REQ-016) — status + admin notes.
 *
 * Body: { status, adminNotes? } (Zod-validated). A status change must be
 * a legal transition per ENQUIRY_STATUS_TRANSITIONS and appends an
 * EnquiryStatusHistory row (changedBy = current admin) in the same
 * transaction. Keeping the same status updates notes only.
 * 400 invalid body / illegal transition · 404 unknown enquiry · 401/403.
 */
export default defineEventHandler(async (event) => {
  try {
    const admin = await requireAdmin(event)

    const body = await readBody(event)
    const parsed = adminEnquiryUpdateSchema.safeParse(body)
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }
    const { status, adminNotes } = parsed.data

    const id = getRouterParam(event, 'id') ?? ''
    const existing = await prisma.enquiry.findUnique({
      where: { id },
      select: { id: true, status: true },
    })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Enquiry not found' })
    }

    const statusChanged = status !== existing.status
    if (statusChanged && !getAllowedEnquiryTransitions(existing.status).includes(status)) {
      throw createError({
        statusCode: 400,
        statusMessage:
          `Cannot move an enquiry from ${ENQUIRY_STATUS_LABELS[existing.status]} ` +
          `to ${ENQUIRY_STATUS_LABELS[status]}.`,
      })
    }

    await prisma.$transaction(async (tx) => {
      await tx.enquiry.update({
        where: { id },
        data: { status, adminNotes },
      })
      if (statusChanged) {
        await tx.enquiryStatusHistory.create({
          data: {
            enquiryId: id,
            status,
            note: adminNotes,
            changedById: admin.id,
          },
        })
      }
    })

    const updated = await prisma.enquiry.findUnique({
      where: { id },
      select: enquiryDetailSelect,
    })
    if (!updated) {
      throw createError({ statusCode: 404, statusMessage: 'Enquiry not found' })
    }

    return {
      success: true,
      data: {
        ...updated,
        history: updated.history.map(entry => ({
          id: entry.id,
          status: entry.status,
          note: entry.note,
          changedByName: entry.changedBy?.name ?? null,
          createdAt: entry.createdAt,
        })),
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/enquiries/[id]', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'An unexpected error occurred',
    })
  }
})
