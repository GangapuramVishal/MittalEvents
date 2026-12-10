import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type {
  PortfolioEventDetail,
  ServiceDetail,
  SiteSetting,
  Testimonial,
} from '#shared/types'
import { useSiteSettings } from '~/composables/useSiteSettings'

export type JsonLdObject = Record<string, unknown>

export interface BreadcrumbItem {
  name: string
  path: string
}

/**
 * Resolve the configured site URL (no trailing slash).
 *
 * Precedence: `NUXT_PUBLIC_SITE_URL` (runtimeConfig.public.siteUrl), then
 * the `site.url` Nuxt site config. Call once at composable top level —
 * the value is static per deployment.
 */
export function resolveSiteUrl(): string {
  const runtime = useRuntimeConfig()
  const fromEnv = typeof runtime.public.siteUrl === 'string' ? runtime.public.siteUrl.trim() : ''
  const fromSiteConfig = useSiteConfig().url ?? ''
  return (fromEnv || fromSiteConfig).replace(/\/+$/, '')
}

/** Build an absolute URL from the site URL and a site-relative path. */
export function absoluteUrl(siteUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  return `${siteUrl}/${path.replace(/^\/+/, '')}`
}

function isNonEmpty(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * LocalBusiness schema built only from real `site_settings` data.
 * Fields that are not set in the DB are omitted — never fabricated.
 * Review markup is added only when genuine published testimonials are
 * passed in, using their DB values verbatim. No aggregateRating.
 */
export function buildLocalBusinessSchema(
  settings: SiteSetting | null,
  siteUrl: string,
  testimonials: Testimonial[] = [],
): JsonLdObject | null {
  const name = settings?.businessName?.trim() || 'Mittal Events'
  const schema: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    name,
  }
  if (siteUrl) schema['url'] = `${siteUrl}/`
  if (isNonEmpty(settings?.tagline)) schema['description'] = settings.tagline.trim()
  if (isNonEmpty(settings?.primaryPhone)) schema['telephone'] = settings.primaryPhone.trim()
  if (isNonEmpty(settings?.publicEmail)) schema['email'] = settings.publicEmail.trim()
  if (isNonEmpty(settings?.serviceArea)) schema['areaServed'] = settings.serviceArea.trim()

  const addressParts: JsonLdObject = { '@type': 'PostalAddress' }
  if (isNonEmpty(settings?.addressLine)) addressParts['streetAddress'] = settings.addressLine.trim()
  if (isNonEmpty(settings?.city)) addressParts['addressLocality'] = settings.city.trim()
  if (isNonEmpty(settings?.state)) addressParts['addressRegion'] = settings.state.trim()
  if (isNonEmpty(settings?.pincode)) addressParts['postalCode'] = settings.pincode.trim()
  addressParts['addressCountry'] = 'IN'
  if (Object.keys(addressParts).length > 2) schema['address'] = addressParts

  const sameAs = [
    settings?.instagramUrl,
    settings?.facebookUrl,
    settings?.youtubeUrl,
  ].filter(isNonEmpty).map((url) => url.trim())
  if (sameAs.length > 0) schema['sameAs'] = sameAs

  const reviews: JsonLdObject[] = []
  for (const testimonial of testimonials) {
    const review: JsonLdObject = {
      '@type': 'Review',
      author: { '@type': 'Person', name: testimonial.customerName },
      reviewBody: testimonial.quote,
    }
    if (
      Number.isInteger(testimonial.rating)
      && testimonial.rating >= 1
      && testimonial.rating <= 5
    ) {
      review['reviewRating'] = {
        '@type': 'Rating',
        ratingValue: String(testimonial.rating),
        bestRating: '5',
      }
    }
    reviews.push(review)
  }
  if (reviews.length > 0) schema['review'] = reviews

  return schema
}

/** BreadcrumbList schema from ordered crumb items (absolute URLs). */
export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
  siteUrl: string,
): JsonLdObject | null {
  if (items.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.path),
    })),
  }
}

/** Service schema for a service page. No offers/prices (quote-only site). */
export function buildServiceSchema(
  service: ServiceDetail,
  settings: SiteSetting | null,
  siteUrl: string,
): JsonLdObject {
  const schema: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(siteUrl, `/services/${service.slug}`)}#service`,
    name: service.name,
    url: absoluteUrl(siteUrl, `/services/${service.slug}`),
    provider: { '@id': `${siteUrl}/#localbusiness` },
  }
  const description = service.seoDescription?.trim() || service.shortDescription?.trim()
  if (isNonEmpty(description)) schema['description'] = description
  if (isNonEmpty(service.tagline)) schema['serviceType'] = service.tagline.trim()
  if (isNonEmpty(settings?.serviceArea)) schema['areaServed'] = settings.serviceArea.trim()
  if (isNonEmpty(service.heroImageUrl)) {
    schema['image'] = absoluteUrl(siteUrl, service.heroImageUrl.trim())
  }
  return schema
}

/**
 * ImageGallery schema for a portfolio detail page.
 * Returns null until genuine images exist (zero-data honesty rule):
 * the cover image and IMAGE gallery items only — never video embeds,
 * never stock placeholders.
 */
export function buildImageGallerySchema(
  event: PortfolioEventDetail,
  siteUrl: string,
): JsonLdObject | null {
  const seen = new Set<string>()
  const media: JsonLdObject[] = []
  const pushImage = (url: string | null | undefined, caption: string | null | undefined) => {
    if (!isNonEmpty(url)) return
    const absolute = absoluteUrl(siteUrl, url.trim())
    if (seen.has(absolute)) return
    seen.add(absolute)
    const item: JsonLdObject = {
      '@type': 'ImageObject',
      contentUrl: absolute,
      name: isNonEmpty(caption) ? caption.trim() : event.title,
    }
    media.push(item)
  }
  pushImage(event.coverImageUrl, event.title)
  for (const image of event.images) {
    if (image.kind === 'IMAGE') pushImage(image.url, image.caption ?? event.title)
  }
  if (media.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    '@id': `${absoluteUrl(siteUrl, `/portfolio/${event.slug}`)}#gallery`,
    name: event.title,
    url: absoluteUrl(siteUrl, `/portfolio/${event.slug}`),
    associatedMedia: media,
  }
}

/**
 * Emit a JSON-LD script tag. Accepts a plain object, ref or getter;
 * emits nothing while the resolved value is null/undefined.
 */
export function useStructuredData(
  schema: MaybeRefOrGetter<JsonLdObject | null | undefined>,
): void {
  useHead(computed(() => {
    const value = toValue(schema)
    if (!value) return { script: [] }
    const type = typeof value['@type'] === 'string' ? value['@type'] : 'schema'
    const id = typeof value['@id'] === 'string' ? value['@id'] : ''
    return {
      script: [{
        key: `ld-${type}-${id}`,
        type: 'application/ld+json' as const,
        innerHTML: JSON.stringify(value),
      }],
    }
  }))
}

/**
 * Site-wide LocalBusiness schema from `site_settings`.
 * Pass published testimonials only when genuine review markup is wanted.
 */
export function useLocalBusinessSchema(
  testimonials?: MaybeRefOrGetter<Testimonial[] | null | undefined>,
): void {
  const { settings } = useSiteSettings()
  const siteUrl = resolveSiteUrl()
  useStructuredData(computed(() => buildLocalBusinessSchema(
    settings.value,
    siteUrl,
    toValue(testimonials) ?? [],
  )))
}
