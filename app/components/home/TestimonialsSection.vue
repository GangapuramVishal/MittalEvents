<script setup lang="ts">
import { computed } from 'vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'

interface Props {
  testimonials: import('#shared/types').Testimonial[]
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const hasTestimonials = computed(() => props.testimonials.length > 0)
const eyebrow = computed(() => props.blocks['home.testimonials.eyebrow']?.value ?? 'Kind Words')
const heading = computed(() => props.blocks['home.testimonials.heading']?.value ?? 'Testimonials')
</script>

<template>
  <section v-if="hasTestimonials" class="py-24 md:py-32 bg-ivory-100">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <figure
          v-for="t in props.testimonials.slice(0, 3)"
          :key="t.id"
          class="rounded-[2px] border border-ivory-200 bg-white p-8"
        >
          <div class="flex gap-1 mb-4" aria-label="Rating">
            <span
              v-for="n in t.rating"
              :key="n"
              class="text-gold-700"
              aria-hidden="true"
            >&#9733;</span>
          </div>
          <blockquote class="font-display text-lg leading-relaxed text-ink-800">
            &ldquo;{{ t.quote }}&rdquo;
          </blockquote>
          <figcaption class="mt-4 text-sm text-stone-600">
            <span class="font-medium text-ink-900">{{ t.customerName }}</span>
            <span v-if="t.city"> &middot; {{ t.city }}</span>
            <span v-if="t.eventType"> &middot; {{ t.eventType }}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>