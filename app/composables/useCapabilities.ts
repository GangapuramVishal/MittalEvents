import { computed } from 'vue'
import type { CapabilitySummary } from '#shared/types'

/**
 * Active capabilities (public). Errors during SSR are suppressed so the
 * section renders with an empty array (and is then omitted).
 */
export function useCapabilities() {
  const { data, error, pending } = useAsyncData<{ success: boolean; data: CapabilitySummary[] } | null>(
    'capabilities',
    async () => {
      try {
        return await $fetch<{ success: boolean; data: CapabilitySummary[] }>('/api/capabilities')
      } catch (e) {
        console.error('[useCapabilities] fetch error', e)
        return null
      }
    },
    { server: true },
  )

  const capabilities = computed(() => {
    if (pending.value || error.value) return []
    const d = data.value
    return (d && d.success && d.data) ? d.data : []
  })

  return { capabilities }
}