<script setup lang="ts">
import { computed } from 'vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { resolveIcon } from '~/components/home/iconMap'

interface Props {
  services: import('#shared/types').ServiceSummary[]
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const eyebrow = computed(() => props.blocks['home.services.eyebrow']?.value ?? 'What We Do')
const heading = computed(() => props.blocks['home.services.heading']?.value ?? 'Signature Services')
</script>

<template>
  <section class="py-24 md:py-32">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <NuxtLink
          v-for="service in props.services"
          :key="service.id"
          :to="`/services/${service.slug}`"
          class="group flex flex-col rounded-[2px] border border-ivory-200 bg-white p-6 hover:border-gold-500 hover:-translate-y-[2px] transition-all duration-300"
          :aria-label="`Service: ${service.name}`"
        >
          <div class="h-12 w-12 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700 group-hover:border-gold-400 transition-colors">
            <component :is="resolveIcon(service.icon)" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 class="mt-4 font-display text-lg font-medium leading-snug text-ink-900 group-hover:text-gold-700 transition-colors">
            {{ service.name }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-stone-600 line-clamp-3">
            {{ service.shortDescription }}
          </p>
        </NuxtLink>
      </div>

      <div class="mt-12 text-center">
        <NuxtLink
          to="/services"
          class="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium uppercase tracking-widest text-gold-700 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          View all services
          <span aria-hidden="true">&rarr;</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>