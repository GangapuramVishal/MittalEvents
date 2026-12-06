import { computed } from 'vue'
import type { Achievement } from '#shared/types'

/**
 * Active achievements (public). The achievements strip is hidden entirely
 * when this array is empty — no fabricated numbers ever render.
 */
export function useAchievements() {
  const { data, error, pending } = useAsyncData<{ success: boolean; data: Achievement[] } | null>(
    'achievements',
    async () => {
      try {
        return await $fetch<{ success: boolean; data: Achievement[] }>('/api/achievements')
      } catch (e) {
        console.error('[useAchievements] fetch error', e)
        return null
      }
    },
    { server: true },
  )

  const achievements = computed(() => {
    if (pending.value || error.value) return []
    const d = data.value
    return (d && d.success && d.data) ? d.data : []
  })

  return { achievements }
}