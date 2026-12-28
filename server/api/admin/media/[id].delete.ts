import { createError, getRouterParam, setResponseStatus } from 'h3'
import { requireAdmin } from '../../../utils/auth'
import { prisma } from '../../../utils/prisma'
import { removeFromStorage, thumbStoragePath } from '../../../utils/media'

const MAX_LISTED_USAGES = 10

/**
 * DELETE /api/admin/media/[id] (REQ-014)
 *
 * ADMIN only (steering.md §3: EDITOR cannot delete). Refuses with 409 —
 * listing where the asset is used — while the image URL (or its thumbnail)
 * is referenced by portfolio images, portfolio cover images, service hero
 * images, or content blocks. Otherwise deletes the Supabase Storage
 * objects and the `media_assets` row; 204 on success.
 */
export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event, 'ADMIN')

    const id = getRouterParam(event, 'id') ?? ''
    const asset = await prisma.mediaAsset.findUnique({ where: { id } })
    if (!asset) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Media asset not found',
      })
    }

    const url = asset.url
    const thumbUrl = asset.thumbUrl

    const [portfolioImages, portfolioCovers, serviceHeroes, contentBlocks] =
      await Promise.all([
        prisma.portfolioImage.findMany({
          where: { OR: [{ url }, { thumbUrl }] },
          select: { event: { select: { title: true, slug: true } } },
          take: MAX_LISTED_USAGES,
        }),
        prisma.portfolioEvent.findMany({
          where: { OR: [{ coverImageUrl: url }, { coverImageUrl: thumbUrl }] },
          select: { title: true, slug: true },
          take: MAX_LISTED_USAGES,
        }),
        prisma.service.findMany({
          where: { OR: [{ heroImageUrl: url }, { heroImageUrl: thumbUrl }, { thumbnailUrl: url }, { thumbnailUrl: thumbUrl }] },
          select: { name: true, slug: true },
          take: MAX_LISTED_USAGES,
        }),
        prisma.contentBlock.findMany({
          where: {
            OR: [{ value: url }, { value: { contains: url } }],
          },
          select: { label: true, key: true },
          take: MAX_LISTED_USAGES,
        }),
      ])

    const usages: string[] = [
      ...portfolioImages.map(
        (image) =>
          `portfolio image in “${image.event.title}” (/${image.event.slug})`,
      ),
      ...portfolioCovers.map(
        (cover) => `cover image of portfolio event “${cover.title}” (/${cover.slug})`,
      ),
      ...serviceHeroes.map(
        (service) => `hero image or card thumbnail of service “${service.name}” (/services/${service.slug})`,
      ),
      ...contentBlocks.map(
        (block) => `content block “${block.label || block.key}”`,
      ),
    ]

    if (usages.length > 0) {
      const listed = usages.slice(0, MAX_LISTED_USAGES).join('; ')
      const extra =
        usages.length > MAX_LISTED_USAGES
          ? `; and ${usages.length - MAX_LISTED_USAGES} more`
          : ''
      throw createError({
        statusCode: 409,
        statusMessage: `This image is in use and cannot be deleted. Used as: ${listed}${extra}. Remove those references first.`,
      })
    }

    await removeFromStorage([asset.storagePath, thumbStoragePath(asset.storagePath)])
    await prisma.mediaAsset.delete({ where: { id: asset.id } })

    setResponseStatus(event, 204)
    return null
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] DELETE /api/admin/media/[id]', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'An unexpected error occurred',
    })
  }
})
