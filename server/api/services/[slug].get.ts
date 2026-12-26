import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const { slug } = event.context.params as { slug: string }
    const service = await prisma.service.findUnique({
      where: { slug },
      include: {
        capabilities: {
          include: { capability: true },
          orderBy: [{ capability: { sortOrder: 'asc' } }],
        },
      },
    })
    if (!service) {
      throw createError({ statusCode: 404, statusMessage: 'Service not found' })
    }
    return {
      success: true,
      data: {
        id: service.id,
        name: service.name,
        slug: service.slug,
        tagline: service.tagline,
        shortDescription: service.shortDescription,
        description: service.description,
        icon: service.icon,
        heroImageUrl: service.heroImageUrl,
        thumbnailUrl: service.thumbnailUrl,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        capabilities: service.capabilities.map((sc) => sc.capability),
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/services/[slug]', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})