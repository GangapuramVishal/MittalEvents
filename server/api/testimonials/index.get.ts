import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        customerName: true,
        city: true,
        eventType: true,
        quote: true,
        rating: true,
        source: true,
      },
    })
    return { success: true, data: testimonials }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/testimonials', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})