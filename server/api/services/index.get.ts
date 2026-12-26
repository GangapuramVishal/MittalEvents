import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        tagline: true,
        shortDescription: true,
        icon: true,
        thumbnailUrl: true,
        sortOrder: true,
      },
    })
    return { success: true, data: services }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/services', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})