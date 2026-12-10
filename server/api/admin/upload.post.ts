import { createError, readMultipartFormData, setResponseStatus } from 'h3'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAdmin } from '../../utils/auth'
import { prisma } from '../../utils/prisma'
import {
  MAX_UPLOAD_BYTES,
  processImage,
  publicStorageUrl,
  removeFromStorage,
  sniffImageType,
  thumbStoragePath,
  uploadToStorage,
} from '../../utils/media'

const altTextSchema = z
  .string()
  .trim()
  .max(255, 'Alt text must be 255 characters or fewer')
  .optional()

/**
 * POST /api/admin/upload (REQ-014)
 *
 * Multipart upload: field `file` (JPG/PNG/WebP, ≤ 10 MB), optional field
 * `altText`. Magic bytes are sniffed server-side, the image is re-encoded
 * through sharp to WebP full + thumb, stored in Supabase Storage, and a
 * `media_assets` row is recorded.
 *
 * 201 { success: true, data: mediaAsset } · 400 invalid type/size/HEIC ·
 * 401/403 via requireAdmin.
 */
export default defineEventHandler(async (event) => {
  try {
    const admin = await requireAdmin(event)

    const parts = await readMultipartFormData(event)
    const filePart = parts?.find((part) => part.name === 'file')
    if (!filePart || !filePart.filename || filePart.data.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Please choose an image file to upload.',
      })
    }

    if (filePart.data.length > MAX_UPLOAD_BYTES) {
      throw createError({
        statusCode: 400,
        statusMessage:
          'This file is larger than 10 MB. Please choose a smaller image.',
      })
    }

    const sniffed = sniffImageType(filePart.data)
    if (sniffed === 'heic') {
      throw createError({
        statusCode: 400,
        statusMessage:
          'HEIC images are not supported. Please export the photo as JPG, PNG or WebP and upload again.',
      })
    }
    if (sniffed === null) {
      throw createError({
        statusCode: 400,
        statusMessage:
          'This file is not a supported image. Please upload a JPG, PNG or WebP image.',
      })
    }

    const altPart = parts?.find((part) => part.name === 'altText')
    const altRaw = altPart ? altPart.data.toString('utf8').trim() : ''
    const altParsed = altTextSchema.safeParse(altRaw || undefined)
    if (!altParsed.success) {
      throw createError({
        statusCode: 400,
        statusMessage:
          altParsed.error.issues[0]?.message ?? 'Invalid alt text',
      })
    }
    const altText = altParsed.data ?? null

    let processed
    try {
      processed = await processImage(filePart.data)
    } catch {
      throw createError({
        statusCode: 400,
        statusMessage:
          'This image could not be read. It may be corrupt — please try a different file.',
      })
    }

    const now = new Date()
    const yyyy = String(now.getUTCFullYear())
    const mm = String(now.getUTCMonth() + 1).padStart(2, '0')
    const uuid = randomUUID()
    const storagePath = `images/${yyyy}/${mm}/${uuid}.webp`
    const thumbPath = thumbStoragePath(storagePath)

    try {
      await uploadToStorage(storagePath, processed.full)
      await uploadToStorage(thumbPath, processed.thumb)
    } catch (storageError) {
      // Best-effort cleanup so a half-upload never leaves an orphan object.
      await removeFromStorage([storagePath, thumbPath]).catch(() => undefined)
      throw storageError
    }

    const originalName =
      filePart.filename.split(/[\\/]/).pop()?.trim().slice(0, 200) || `${uuid}.webp`

    let asset
    try {
      asset = await prisma.mediaAsset.create({
        data: {
          fileName: originalName,
          storagePath,
          url: publicStorageUrl(storagePath),
          thumbUrl: publicStorageUrl(thumbPath),
          mimeType: 'image/webp',
          sizeBytes: processed.full.length,
          width: processed.width,
          height: processed.height,
          altText,
          uploadedById: admin.id,
        },
      })
    } catch (dbError) {
      await removeFromStorage([storagePath, thumbPath]).catch(() => undefined)
      throw dbError
    }

    setResponseStatus(event, 201)
    return { success: true, data: asset }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/upload', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'The upload could not be completed. Please try again.',
    })
  }
})
