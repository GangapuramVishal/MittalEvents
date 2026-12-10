import { watch } from 'vue'
import { useSiteSettings } from '~/composables/useSiteSettings'

type GtagCommand = (command: string, ...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: GtagCommand
  }
}

/** Routes that must never emit analytics (admin panel, login, dev audit). */
const EXCLUDED_PREFIXES = ['/admin', '/auth', '/_']

function isExcludedPath(path: string): boolean {
  return EXCLUDED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  )
}

/**
 * GA4 loader (REQ-020, steering §5/§16).
 *
 * Measurement ID resolution: Admin Panel DB value (`site_settings.
 * gaMeasurementId`) first, then `NUXT_PUBLIC_GA_MEASUREMENT_ID` env
 * (`runtimeConfig.public.gaMeasurementId`). With neither set, nothing
 * is loaded — no gtag script, no network call (dev logs one line).
 *
 * The GSC verification tag is already rendered by useSeo (REQ-019)
 * with the same DB-first precedence; it is not duplicated here.
 */
export default defineNuxtPlugin(() => {
  const route = useRoute()
  const router = useRouter()
  const runtime = useRuntimeConfig()
  const envMeasurementId = typeof runtime.public.gaMeasurementId === 'string'
    ? runtime.public.gaMeasurementId.trim()
    : ''

  // Admin/auth/dev routes are analytics-free by design.
  if (isExcludedPath(route.path)) return

  const { settings, pending } = useSiteSettings()

  let loadedMeasurementId: string | null = null
  let lastPagePath: string | null = null
  let settled = false

  function sendPageView(fullPath: string): void {
    if (!loadedMeasurementId || !window.gtag) return
    if (isExcludedPath(fullPath)) return
    if (fullPath === lastPagePath) return
    lastPagePath = fullPath
    window.gtag('event', 'page_view', {
      page_path: fullPath,
      page_location: `${window.location.origin}${fullPath}`,
    })
  }

  function loadGtag(measurementId: string): void {
    if (loadedMeasurementId === measurementId) return
    loadedMeasurementId = measurementId

    window.dataLayer = window.dataLayer ?? []
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push(args)
    }
    window.gtag('js', new Date())
    // Manual pageviews only (initial load + SPA navigations below),
    // so the automatic config pageview is disabled to avoid duplicates.
    window.gtag('config', measurementId, { send_page_view: false })

    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    document.head.appendChild(script)
  }

  // Resolve once settings have settled (SSR payload normally provides
  // them immediately on the client; the watch covers slower fetches).
  watch(
    [settings, pending],
    () => {
      if (settled || pending.value) return
      settled = true

      const dbMeasurementId = settings.value?.gaMeasurementId?.trim() ?? ''
      const measurementId = dbMeasurementId || envMeasurementId

      if (!measurementId) {
        if (import.meta.dev) {
          console.info('[analytics] inactive — no GA measurement ID configured')
        }
        return
      }

      loadGtag(measurementId)
      sendPageView(route.fullPath)
    },
    { immediate: true },
  )

  router.afterEach((to) => {
    sendPageView(to.fullPath)
  })
})
