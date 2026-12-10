import { prisma } from '../../utils/prisma'

/**
 * Sitemap source (REQ-019): every ACTIVE portfolio event as
 * /portfolio/{slug}. Inactive rows are excluded here, server-side,
 * so they never appear in /sitemap.xml.
 */
export default defineSitemapEventHandler(async () => {
  try {
    const events = await prisma.portfolioEvent.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      select: { slug: true, updatedAt: true },
    })
    return events.map((event) => ({
      loc: `/portfolio/${event.slug}`,
      ...(event.updatedAt ? { lastmod: event.updatedAt.toISOString() } : {}),
    }))
  }
  catch (error) {
    console.error('[sitemap] portfolio source failed', error)
    return []
  }
})
