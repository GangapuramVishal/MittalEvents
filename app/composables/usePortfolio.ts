import { computed, unref, ref, type Ref } from 'vue'
import type {
  PortfolioEventSummary,
  PortfolioEventDetail,
} from '#shared/types'

interface PortfolioListResponse {
  success: boolean
  data: PortfolioEventSummary[]
  meta?: { page: number; limit: number; total: number; totalPages: number }
}

/**
 * Active portfolio events (public). Used by Featured Work to check existence.
 * Errors during SSR are suppressed so the section renders with an empty array.
 */
export function usePortfolio() {
  const { data, error, pending } = useAsyncData<PortfolioListResponse | null>(
    'portfolio',
    async () => {
      try {
        return await $fetch<PortfolioListResponse>('/api/portfolio')
      } catch (e) {
        console.error('[usePortfolio] fetch error', e)
        return null
      }
    },
    { server: true },
  )

  const events = computed(() => {
    if (pending.value || error.value) return []
    const d = data.value
    return (d && d.success && d.data) ? d.data : []
  })

  return { events }
}

/**
 * Filtered, paginated portfolio list. Reads the `service` and `page` refs
 * (typically derived from the route query) and refetches when they change.
 * Errors are suppressed so the page renders the honest empty state instead of
 * a runtime error.
 */
export function usePortfolioList(serviceSlug: Ref<string | null>, page: Ref<number> = ref(1)) {
  const { data, pending, error } = useFetch<PortfolioListResponse>(
    () => {
      const parts = [`limit=24`]
      const svc = unref(serviceSlug)
      if (svc) parts.push(`service=${encodeURIComponent(svc)}`)
      const pg = unref(page)
      if (pg > 1) parts.push(`page=${pg}`)
      return `/api/portfolio?${parts.join('&')}`
    },
    { server: true },
  )

  const events = computed(() => {
    if (pending.value || error.value) return []
    const d = data.value
    return (d && d.success && d.data) ? d.data : []
  })

  const meta = computed(() => data.value?.meta ?? null)

  return { events, pending, error, meta }
}

/**
 * Single portfolio event with images. Errors suppressed; `notFound` becomes
 * true so the detail page can render its own graceful 404 state.
 */
export function usePortfolioDetail(slug: Ref<string> | string) {
  const slugRef = computed(() => (typeof slug === 'string' ? slug : unref(slug)))

  const { data, pending, error } = useFetch<{ success: boolean; data: PortfolioEventDetail }>(
    () => `/api/portfolio/${slugRef.value}`,
    { server: true },
  )

  const event = computed(() => data.value?.data ?? null)
  const notFound = computed(
    () => !pending.value && !error.value && !event.value,
  )

  return { event, pending, error, notFound }
}