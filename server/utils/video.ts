/**
 * Video URL parsing (REQ-017, steering.md §10).
 *
 * Portfolio gallery videos are never uploaded — only YouTube, Vimeo or
 * Instagram reel URLs. Derives { provider, videoId } for the click-to-load
 * facade (app/components/portfolio/VideoEmbed.vue). Returns null for
 * anything unrecognised so the caller can reject with a 400.
 */

export type VideoProvider = 'youtube' | 'vimeo' | 'instagram'

export interface ParsedVideoUrl {
  provider: VideoProvider
  videoId: string
}

export function parseVideoUrl(rawUrl: string): ParsedVideoUrl | null {
  let url: URL
  try {
    url = new URL(rawUrl.trim())
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\.|^m\./, '')
  const segments = url.pathname.split('/').filter(Boolean)

  // YouTube: youtube.com/watch?v=ID, /shorts/ID, /embed/ID, youtu.be/ID
  if (host === 'youtu.be' && segments[0]) {
    return { provider: 'youtube', videoId: segments[0] }
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const watchId = url.searchParams.get('v')
    if (watchId) return { provider: 'youtube', videoId: watchId }
    if ((segments[0] === 'shorts' || segments[0] === 'embed') && segments[1]) {
      return { provider: 'youtube', videoId: segments[1] }
    }
    return null
  }

  // Vimeo: vimeo.com/{numeric id} (optionally /channels/.../{id} last segment)
  if (host === 'vimeo.com') {
    const numeric = [...segments].reverse().find(seg => /^\d+$/.test(seg))
    if (numeric) return { provider: 'vimeo', videoId: numeric }
    return null
  }

  // Instagram: instagram.com/reel/{code}/ or /p/{code}/
  if (host === 'instagram.com') {
    if ((segments[0] === 'reel' || segments[0] === 'reels' || segments[0] === 'p') && segments[1]) {
      return { provider: 'instagram', videoId: segments[1] }
    }
    return null
  }

  return null
}
