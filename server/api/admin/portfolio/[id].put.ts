import { createError, getRouterParam, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { portfolioEventSchema } from '../../../../shared/schemas/portfolio'
import { isUniqueViolation, toPortfolioImageCreates } from '../../../utils/portfolio'

const detailSelect = {
  id: true,
  title: true,
  slug: true,
  serviceId: true,
  city: true,
  eventDate: true,
  summary: true,
  description: true,
  coverImageUrl: true,
  isFeatured: true,
  isActive: true,
  sortOrder: true,
  images: {
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true, url: true, thumbUrl: true, caption: true,
      kind: true, videoProvider: true, videoId: true, sortOrder: true,
    },
  },
} as const

/**
 * PUT /api/admin/portfolio/[id] (REQ-017) — update event and replace its
 * gallery in one transaction. 400 · 404 · 409 slug.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const parsed = portfolioEventSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }
    const input = parsed.data
    const images = toPortfolioImageCreates(input.images)
    const id = getRouterParam(event, 'id') ?? ''

    const existing = await prisma.portfolioEvent.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Portfolio event not found' })
    }

    if (input.serviceId) {
      const service = await prisma.service.findUnique({
        where: { id: input.serviceId },
        select: { id: true },
      })
      if (!service) {
        throw createError({ statusCode: 400, statusMessage: 'Selected service does not exist' })
      }
    }

    let updated
    try {
      updated = await prisma.$transaction(async (tx) => {
        await tx.portfolioEvent.update({
          where: { id },
          data: {
            title: input.title,
            slug: input.slug,
            serviceId: input.serviceId,
            city: input.city,
            eventDate: input.eventDate ? new Date(input.eventDate) : null,
            summary: input.summary,
            description: input.description,
            coverImageUrl: input.coverImageUrl,
            isFeatured: input.isFeatured,
            isActive: input.isActive,
            sortOrder: input.sortOrder,
          },
        })
        await tx.portfolioImage.deleteMany({ where: { eventId: id } })
        if (images.length) {
          await tx.portfolioImage.createMany({
            data: images.map(image => ({ ...image, eventId: id })),
          })
        }
        return tx.portfolioEvent.findUniqueOrThrow({ where: { id }, select: detailSelect })
      })
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw createError({ statusCode: 409, statusMessage: `Slug "${input.slug}" is already in use` })
      }
      throw error
    }

    return { success: true, data: updated }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/portfolio/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
