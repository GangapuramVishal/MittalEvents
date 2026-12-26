import { createError, readBody, setResponseStatus } from 'h3'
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
 * POST /api/admin/services (REQ-017) — create a service with capability
 * mappings. 201 created · 400 validation/unknown capability · 409 slug taken.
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

    const capabilityIds = [...new Set(input.capabilityIds)]
    if (capabilityIds.length) {
      const found = await prisma.capability.count({ where: { id: { in: capabilityIds } } })
      if (found !== capabilityIds.length) {
        throw createError({ statusCode: 400, statusMessage: 'One or more capabilities do not exist' })
      }
    }

    let created
    try {
      created = await prisma.$transaction(async (tx) => {
        const service = await tx.service.create({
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
        if (capabilityIds.length) {
          await tx.serviceCapability.createMany({
            data: capabilityIds.map(capabilityId => ({ serviceId: service.id, capabilityId })),
          })
        }
        return tx.service.findUniqueOrThrow({ where: { id: service.id }, select: detailSelect })
      })
    } catch (error) {
      if (isSlugConflict(error)) {
        throw createError({ statusCode: 409, statusMessage: `Slug "${input.slug}" is already in use` })
      }
      throw error
    }

    setResponseStatus(event, 201)
    return {
      success: true,
      data: { ...created, capabilityIds: created.capabilities.map(c => c.capabilityId) },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] POST /api/admin/services', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

function isSlugConflict(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null &&
    'code' in error && (error as { code: unknown }).code === 'P2002'
  )
}
