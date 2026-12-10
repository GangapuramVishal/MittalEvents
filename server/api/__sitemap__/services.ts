import { prisma } from '../../utils/prisma'

/**
 * Sitemap source (REQ-019): every ACTIVE service as /services/{slug}.
 * Inactive rows are excluded here, server-side, so they never appear
 * in /sitemap.xml.
 */
export default defineSitemapEventHandler(async () => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { slug: true, updatedAt: true },
    })
    return services.map((service) => ({
      loc: `/services/${service.slug}`,
      ...(service.updatedAt ? { lastmod: service.updatedAt.toISOString() } : {}),
    }))
  }
  catch (error) {
    console.error('[sitemap] services source failed', error)
    return []
  }
})
