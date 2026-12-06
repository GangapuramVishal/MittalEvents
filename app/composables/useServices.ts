import { computed } from 'vue'
import type { ServiceSummary } from '#shared/types'

/**
 * Active services (public). Used by the header/footer.
 * Errors during SSR are suppressed so the page renders with empty array.
 */
export function useServices() {
  const { data: servicesData, error, pending } = useAsyncData<{ success: boolean; data: ServiceSummary[] } | null>('services', async () => {
    try {
      return await $fetch<{ success: boolean; data: ServiceSummary[] }>('/api/services')
    } catch (e) {
      console.error('[useServices] fetch error', e)
      return null
    }
  }, { server: true })

  const services = computed(() => {
    if (pending.value || error.value) return []
    const d = servicesData.value
    return (d && d.success && d.data) ? d.data : []
  })

  return { services }
}
