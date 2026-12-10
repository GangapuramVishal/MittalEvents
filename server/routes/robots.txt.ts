/**
 * robots.txt (REQ-019, steering §13).
 *
 * Served dynamically so the Sitemap URL follows the configured site URL
 * (`NUXT_PUBLIC_SITE_URL` env first, then `site.url` config) instead of
 * hardcoding the domain in a static file.
 */
export default defineEventHandler((event) => {
  const runtime = useRuntimeConfig(event)
  const fromEnv = typeof runtime.public.siteUrl === 'string' ? runtime.public.siteUrl.trim() : ''
  const fromSiteConfig = getSiteConfig(event).url ?? ''
  const siteUrl = (fromEnv || fromSiteConfig).replace(/\/+$/, '')
  const sitemapUrl = siteUrl ? `${siteUrl}/sitemap.xml` : '/sitemap.xml'

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=3600')

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n')
})
