<script setup lang="ts">
import { computed } from 'vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { resolveIcon } from '~/components/home/iconMap'

interface Props {
  capabilities: import('#shared/types').CapabilitySummary[]
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const eyebrow = computed(() => props.blocks['home.capabilities.eyebrow']?.value ?? 'What We Offer')
const heading = computed(() => props.blocks['home.capabilities.heading']?.value ?? 'Our Capabilities')
</script>

<template>
  <section class="py-24 md:py-32 bg-ivory-100">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="cap in props.capabilities"
          :key="cap.id"
          class="rounded-[2px] border border-ivory-200 bg-white p-6 hover:border-gold-500 transition-colors duration-300"
        >
          <div class="h-12 w-12 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700">
            <component :is="resolveIcon(cap.icon)" class="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 class="mt-4 font-display text-lg font-medium leading-snug text-ink-900">
            {{ cap.title }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-stone-600">
            {{ cap.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>