import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const capabilities = await prisma.capability.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      select: {
        id: true,
        title: true,
        description: true,
        icon: true,
        sortOrder: true,
      },
    })
    return { success: true, data: capabilities }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/capabilities', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})