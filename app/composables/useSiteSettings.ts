import { computed } from 'vue'
import type { SiteSetting } from '#shared/types'

interface SiteSettingPayload {
  success: boolean
  data: SiteSetting | null
}

/**
 * Site settings (singleton from DB). Editable in Admin Panel.
 * All values come from /api/settings/public; nothing is hardcoded here.
 * Errors during SSR are caught and return null so the page renders
 * with defaults, not a white screen.
 */
export function useSiteSettings() {
  const { data: settingsData, pending } = useAsyncData<SiteSettingPayload | null>('site-settings', async () => {
    try {
      return await $fetch<SiteSettingPayload>('/api/settings/public')
    } catch (e) {
      console.error('[useSiteSettings] fetch error', e)
      return null
    }
  })

  const settings = computed(() => {
    if (!settingsData.value) return null
    return (settingsData.value.success && settingsData.value.data) ? settingsData.value.data : null
  })

  return {
    settings,
    pending: computed(() => pending.value),
    error: computed(() => !!settingsData.value && !settingsData.value.success),
  }
}
