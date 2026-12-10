import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { Testimonial } from '#shared/types'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { absoluteUrl, resolveSiteUrl, useLocalBusinessSchema } from '~/composables/useStructuredData'

export interface SeoOptions {
  /** Page title. The business name suffix is appended unless already present. */
  title: MaybeRefOrGetter<string | null | undefined>
  description?: MaybeRefOrGetter<string | null | undefined>
  /** Site-relative path for the canonical URL. Defaults to the current route. */
  path?: string
  type?: 'website' | 'article'
  /** OG/Twitter image. Falls back to the branded default asset. */
  image?: MaybeRefOrGetter<string | null | undefined>
  imageAlt?: MaybeRefOrGetter<string | null | undefined>
  imageWidth?: number
  imageHeight?: number
  /** Published testimonials, only for truthful review markup on LocalBusiness. */
  testimonials?: MaybeRefOrGetter<Testimonial[] | null | undefined>
}

/** Branded default OG image (1200×630, generated wordmark card in public/). */
export const DEFAULT_OG_IMAGE_PATH = '/og-default.png'
export const DEFAULT_OG_IMAGE_WIDTH = 1200
export const DEFAULT_OG_IMAGE_HEIGHT = 630

/**
 * One helper for every public page (REQ-019, steering §13):
 * title, description, absolute canonical, Open Graph + Twitter meta.
 *
 * - Business name / fallbacks come from `site_settings` (DB) via
 *   useSiteSettings, never hardcoded contact data.
 * - The GSC verification meta tag renders only when an ID resolves
 *   (DB first, then `NUXT_PUBLIC_GSC_VERIFICATION` env). GA4 loading
 *   itself is REQ-020 and is deliberately not done here.
 * - Emits the site-wide LocalBusiness JSON-LD on every public page.
 */
export function useSeo(options: SeoOptions): void {
  const route = useRoute()
  const { settings } = useSiteSettings()
  const runtime = useRuntimeConfig()
  const siteConfig = useSiteConfig()
  const siteUrl = resolveSiteUrl()
  const path = options.path ?? route.path

  useLocalBusinessSchema(options.testimonials)

  const businessName = computed(() => settings.value?.businessName?.trim()
    || (typeof siteConfig.name === 'string' && siteConfig.name.trim() ? siteConfig.name.trim() : 'Mittal Events'))

  const title = computed(() => {
    const name = businessName.value
    const rawTitle = toValue(options.title)?.trim()
    if (!rawTitle) {
      const tagline = settings.value?.tagline?.trim()
      return tagline ? `${name} — ${tagline}` : name
    }
    return rawTitle.includes(name) ? rawTitle : `${rawTitle} | ${name}`
  })

  const description = computed(() => toValue(options.description)?.trim()
    || settings.value?.serviceArea?.trim()
    || settings.value?.tagline?.trim()
    || undefined)

  const canonical = computed(() => absoluteUrl(siteUrl, path))

  const image = computed(() => absoluteUrl(
    siteUrl,
    toValue(options.image)?.trim() || DEFAULT_OG_IMAGE_PATH,
  ))
  const hasProvidedImage = computed(() => !!toValue(options.image)?.trim())
  const imageWidth = computed(() =>
    options.imageWidth ?? (hasProvidedImage.value ? undefined : DEFAULT_OG_IMAGE_WIDTH))
  const imageHeight = computed(() =>
    options.imageHeight ?? (hasProvidedImage.value ? undefined : DEFAULT_OG_IMAGE_HEIGHT))
  const imageAlt = computed(() => toValue(options.imageAlt)?.trim() || title.value)

  // GSC verification: DB value first, then env. Rendered only when set.
  const extraMeta = computed(() => {
    const gscVerification = settings.value?.gscVerification?.trim()
      || (typeof runtime.public.gscVerification === 'string' ? runtime.public.gscVerification.trim() : '')
    return gscVerification
      ? [{ name: 'google-site-verification', content: gscVerification }]
      : []
  })

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: options.type ?? 'website',
    ogUrl: canonical,
    ogSiteName: businessName,
    ogImage: image,
    ogImageAlt: imageAlt,
    ogImageWidth: imageWidth,
    ogImageHeight: imageHeight,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
  })
  useHead({
    link: [{ rel: 'canonical', href: canonical }],
    meta: extraMeta,
  })
}
