import { prisma } from '../../utils/prisma'

interface ContentBlockData {
  label: string
  type: string
  value: string
}

type ContentBlocks = Record<string, ContentBlockData>

export default defineEventHandler(async (event) => {
  try {
    const rows = await prisma.contentBlock.findMany()
    const blocks: ContentBlocks = {}
    for (const row of rows) {
      blocks[row.key] = {
        label: row.label,
        type: row.type,
        value: row.value,
      }
    }
    return { success: true, data: blocks }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/content/public', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})