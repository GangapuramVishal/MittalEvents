import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const achievements = await prisma.achievement.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
      select: {
        id: true,
        label: true,
        value: true,
        suffix: true,
        icon: true,
        sortOrder: true,
      },
    })
    return { success: true, data: achievements }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/achievements', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})