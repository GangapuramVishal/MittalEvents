import { createError } from 'h3'
import type { PortfolioImageInput } from '../../shared/schemas/portfolio'
import { parseVideoUrl } from './video'

export interface PortfolioImageCreate {
  kind: 'IMAGE' | 'VIDEO_EMBED'
  url: string
  thumbUrl: string | null
  caption: string | null
  videoProvider: string | null
  videoId: string | null
  sortOrder: number
}

/**
 * Convert validated gallery input (REQ-017) to Prisma create rows.
 * Video items are parsed to { provider, videoId } per steering.md §10;
 * an unrecognised video URL is a 400. Array order becomes sortOrder.
 */
export function toPortfolioImageCreates(images: PortfolioImageInput[]): PortfolioImageCreate[] {
  return images.map((image, index) => {
    if (image.kind === 'VIDEO_EMBED') {
      const parsed = parseVideoUrl(image.videoUrl)
      if (!parsed) {
        throw createError({
          statusCode: 400,
          statusMessage:
            'Video URL must be a YouTube, Vimeo or Instagram reel link',
        })
      }
      return {
        kind: 'VIDEO_EMBED' as const,
        url: image.videoUrl,
        thumbUrl: null,
        caption: image.caption,
        videoProvider: parsed.provider,
        videoId: parsed.videoId,
        sortOrder: index,
      }
    }
    return {
      kind: 'IMAGE' as const,
      url: image.url,
      thumbUrl: image.thumbUrl,
      caption: image.caption,
      videoProvider: null,
      videoId: null,
      sortOrder: index,
    }
  })
}

/** True for a Prisma unique-constraint violation (slug). */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null &&
    'code' in error && (error as { code: unknown }).code === 'P2002'
  )
}
