import { createError, getRouterParam } from 'h3'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'

/** Detail shape returned to the admin UI (mirrored in the PUT handler). */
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
} satisfies Prisma.EnquirySelect

/**
 * GET /api/admin/enquiries/[id] (REQ-016)
 *
 * Full enquiry detail including the status-history audit trail
 * (oldest first). 404 when the enquiry does not exist.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id') ?? ''
    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
      select: enquiryDetailSelect,
    })
    if (!enquiry) {
      throw createError({ statusCode: 404, statusMessage: 'Enquiry not found' })
    }

    return {
      success: true,
      data: {
        ...enquiry,
        history: enquiry.history.map(entry => ({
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
    console.error('[API] /api/admin/enquiries/[id]', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'An unexpected error occurred',
    })
  }
})
