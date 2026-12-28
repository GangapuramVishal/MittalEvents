import { createError, getRouterParam, readBody } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { serviceSchema } from '../../../../shared/schemas/service'

const detailSelect = {
  id: true,
  name: true,
  slug: true,
  tagline: true,
  shortDescription: true,
  description: true,
  icon: true,
  heroImageUrl: true,
  thumbnailUrl: true,
  seoTitle: true,
  seoDescription: true,
  isActive: true,
  sortOrder: true,
  capabilities: { select: { capabilityId: true } },
} as const

/**
 * PUT /api/admin/services/[id] (REQ-017) — update a service and replace
 * its capability mappings. 400 validation/unknown capability · 404 ·
 * 409 slug taken by another service.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const parsed = serviceSchema.safeParse(await readBody(event))
    if (!parsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }
    const input = parsed.data
    const id = getRouterParam(event, 'id') ?? ''

    const existing = await prisma.service.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Service not found' })
    }

    const capabilityIds = [...new Set(input.capabilityIds)]
    if (capabilityIds.length) {
      const found = await prisma.capability.count({ where: { id: { in: capabilityIds } } })
      if (found !== capabilityIds.length) {
        throw createError({ statusCode: 400, statusMessage: 'One or more capabilities do not exist' })
      }
    }

    let updated
    try {
      updated = await prisma.$transaction(async (tx) => {
        await tx.service.update({
          where: { id },
          data: {
            name: input.name,
            slug: input.slug,
            tagline: input.tagline,
            shortDescription: input.shortDescription,
            description: input.description,
            icon: input.icon,
            heroImageUrl: input.heroImageUrl,
            thumbnailUrl: input.thumbnailUrl,
            seoTitle: input.seoTitle,
            seoDescription: input.seoDescription,
            isActive: input.isActive,
            sortOrder: input.sortOrder,
          },
        })
        await tx.serviceCapability.deleteMany({ where: { serviceId: id } })
        if (capabilityIds.length) {
          await tx.serviceCapability.createMany({
            data: capabilityIds.map(capabilityId => ({ serviceId: id, capabilityId })),
          })
        }
        return tx.service.findUniqueOrThrow({ where: { id }, select: detailSelect })
      })
    } catch (error) {
      if (isSlugConflict(error)) {
        throw createError({ statusCode: 409, statusMessage: `Slug "${input.slug}" is already in use` })
      }
      throw error
    }

    return {
      success: true,
      data: { ...updated, capabilityIds: updated.capabilities.map(c => c.capabilityId) },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] PUT /api/admin/services/[id]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

function isSlugConflict(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null &&
    'code' in error && (error as { code: unknown }).code === 'P2002'
  )
}
