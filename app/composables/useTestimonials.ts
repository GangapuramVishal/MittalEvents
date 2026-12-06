import { computed } from 'vue'
import type { Testimonial } from '#shared/types'

/**
 * Published testimonials only. The testimonials section is hidden entirely
 * unless at least one isPublished = true.
 */
export function useTestimonials() {
  const { data, error, pending } = useAsyncData<{ success: boolean; data: Testimonial[] } | null>(
    'testimonials',
    async () => {
      try {
        return await $fetch<{ success: boolean; data: Testimonial[] }>('/api/testimonials')
      } catch (e) {
        console.error('[useTestimonials] fetch error', e)
        return null
      }
    },
    { server: true },
  )

  const testimonials = computed(() => {
    if (pending.value || error.value) return []
    const d = data.value
    return (d && d.success && d.data) ? d.data : []
  })

  return { testimonials }
}