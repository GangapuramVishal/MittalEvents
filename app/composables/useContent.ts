import { computed } from 'vue'
import type { ContentBlockMap } from '#shared/types'

/**
 * Content blocks (DB-driven, editable in Admin Panel).
 * Errors during SSR are caught and return empty so the page renders.
 */
export function useContent() {
  const { data: contentData } = useAsyncData<{ success: boolean; data: ContentBlockMap } | null>('content', async () => {
    try {
      return await $fetch<{ success: boolean; data: ContentBlockMap }>('/api/content/public')
    } catch (e) {
      console.error('[useContent] fetch error', e)
      return null
    }
  })

  const blocks = computed(() => {
    if (!contentData.value) return {}
    return (contentData.value.success && contentData.value.data) ? contentData.value.data : {}
  })

  return { blocks }
}
