/**
 * Media pipeline (REQ-014) — image sniffing, sharp re-encode, Supabase
 * Storage access. Server-side only; never import from client code.
 *
 * Rules per steering.md §10:
 * - Accepted input: JPG, PNG, WebP up to 10 MB. HEIC/HEIF is rejected;
 *   detected from the `ftyp` box brand, never from extension/MIME header.
 * - Magic bytes are sniffed before sharp sees the buffer.
 * - Output is always WebP (EXIF stripped by re-encode): full image max
 *   2000px wide at quality 82, thumbnail max 800px wide at quality 78,
 *   both `withoutEnlargement`.
 * - Stored in the public `media` bucket at
 *   `images/{yyyy}/{mm}/{uuid}.webp` (+ `-thumb.webp`).
 *
 * sharp native binary fallback (Done-when, REQ-024 gate):
 * `sharp` ships a prebuilt libvips binary per platform via npm optional
 * dependencies. It is verified working locally and MUST be re-verified on
 * Hostinger Node 22 at deploy time (REQ-024). If the binary cannot load
 * there, the fallback plan is, in order:
 *   1. Install the platform-matching prebuilt (`@img/sharp-linux-*`) for
 *      the Hostinger glibc/arch and rebuild the Nitro output.
 *   2. If Hostinger forbids native addons entirely, replace the sharp
 *      step with Supabase Storage's built-in image transformation
 *      (`/render/image/public/...`) and keep magic-byte sniffing +
 *      size caps server-side; original bytes are then never served
 *      directly, only transformed renditions.
 * Do not silently store original uploads as a fallback — re-encode is a
 * security control (steering.md §15), not just an optimisation.
 */

import sharp from 'sharp'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const FULL_MAX_WIDTH = 2000
export const FULL_QUALITY = 82
export const THUMB_MAX_WIDTH = 800
export const THUMB_QUALITY = 78

export type SniffedImageType = 'jpeg' | 'png' | 'webp' | 'heic' | null

const HEIC_BRANDS = new Set([
  'heic',
  'heix',
  'heim',
  'heis',
  'hevc',
  'hevm',
  'hevs',
  'mif1',
  'mif2',
  'msf1',
  'avif',
  'avis',
])

/**
 * Identify an image from its magic bytes. Returns 'heic' for HEIC/HEIF/AVIF
 * so callers can show a dedicated unsupported-format message.
 */
export function sniffImageType(buffer: Buffer): SniffedImageType {
  if (buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg'
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png'
  }
  // WebP: RIFF....WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp'
  }
  // ISO BMFF (HEIC/HEIF/AVIF): ....ftyp<brand>
  if (buffer.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buffer.toString('ascii', 8, 12)
    if (HEIC_BRANDS.has(brand)) return 'heic'
  }
  return null
}

export interface ProcessedImage {
  full: Buffer
  thumb: Buffer
  width: number
  height: number
}

/**
 * Re-encode through sharp: honours EXIF orientation, then strips all
 * metadata via the WebP output. Throws when sharp cannot decode the input
 * (corrupt/truncated file) so the caller can return a clear 400.
 */
export async function processImage(buffer: Buffer): Promise<ProcessedImage> {
  const full = await sharp(buffer)
    .rotate()
    .resize({ width: FULL_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: FULL_QUALITY })
    .toBuffer({ resolveWithObject: true })

  const thumb = await sharp(buffer)
    .rotate()
    .resize({ width: THUMB_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: THUMB_QUALITY })
    .toBuffer()

  return {
    full: full.data,
    thumb,
    width: full.info.width,
    height: full.info.height,
  }
}

interface StorageConfig {
  url: string
  serviceRoleKey: string
  bucket: string
}

function storageConfig(): StorageConfig {
  const url = (
    process.env.SUPABASE_URL ?? process.env.NUXT_PUBLIC_SUPABASE_URL ?? ''
  ).replace(/\/+$/, '')
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NUXT_SUPABASE_SERVICE_KEY ??
    ''
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  if (!url || !serviceRoleKey) {
    throw new Error('Supabase Storage is not configured on the server')
  }
  return { url, serviceRoleKey, bucket }
}

function storageHeaders(serviceRoleKey: string): Record<string, string> {
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
  }
}

/** Public-read URL for a bucket-relative storage path. */
export function publicStorageUrl(storagePath: string): string {
  const { url, bucket } = storageConfig()
  return `${url}/storage/v1/object/public/${bucket}/${encodeURI(storagePath)}`
}

/** Upload one object. Throws (status only, no body leak) on failure. */
export async function uploadToStorage(
  storagePath: string,
  data: Buffer,
): Promise<void> {
  const { url, serviceRoleKey, bucket } = storageConfig()
  const response = await fetch(
    `${url}/storage/v1/object/${bucket}/${encodeURI(storagePath)}`,
    {
      method: 'POST',
      headers: {
        ...storageHeaders(serviceRoleKey),
        'Content-Type': 'image/webp',
        'x-upsert': 'false',
      },
      body: new Uint8Array(data),
    },
  )
  if (!response.ok) {
    throw new Error(`Storage upload failed (${response.status})`)
  }
}

/** Delete objects by bucket-relative paths. Throws on failure. */
export async function removeFromStorage(storagePaths: string[]): Promise<void> {
  if (storagePaths.length === 0) return
  const { url, serviceRoleKey, bucket } = storageConfig()
  const response = await fetch(`${url}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      ...storageHeaders(serviceRoleKey),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: storagePaths }),
  })
  if (!response.ok) {
    throw new Error(`Storage delete failed (${response.status})`)
  }
}

/** `images/2026/01/<uuid>.webp` → `images/2026/01/<uuid>-thumb.webp` */
export function thumbStoragePath(storagePath: string): string {
  return storagePath.replace(/\.webp$/i, '-thumb.webp')
}
