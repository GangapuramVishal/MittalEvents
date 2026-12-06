import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const { slug } = event.context.params as { slug: string }

    const eventData = await prisma.portfolioEvent.findFirst({
      where: { slug, isActive: true },
      include: {
        service: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ sortOrder: 'asc' }] },
      },
    })
    if (!eventData) {
      throw createError({ statusCode: 404, statusMessage: 'Event not found' })
    }

    const images = eventData.images.map((image) => ({
      id: image.id,
      url: image.url,
      thumbUrl: image.thumbUrl ?? null,
      caption: image.caption ?? null,
      kind: image.kind as 'IMAGE' | 'VIDEO_EMBED',
      videoProvider: image.videoProvider ?? null,
      videoId: image.videoId ?? null,
      sortOrder: image.sortOrder,
    }))

    return {
      success: true,
      data: {
        id: eventData.id,
        title: eventData.title,
        slug: eventData.slug,
        serviceId: eventData.serviceId ?? null,
        city: eventData.city ?? null,
        eventDate: eventData.eventDate?.toISOString() ?? null,
        summary: eventData.summary ?? null,
        description: eventData.description ?? null,
        coverImageUrl: eventData.coverImageUrl ?? null,
        isFeatured: eventData.isFeatured,
        isActive: eventData.isActive,
        service: eventData.service,
        images,
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/portfolio/[slug]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
