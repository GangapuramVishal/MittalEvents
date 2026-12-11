<script setup lang="ts">
import { computed } from 'vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'

interface Props {
  events: import('#shared/types').PortfolioEventSummary[]
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const hasEvents = computed(() => props.events.length > 0)
const eyebrow = computed(() => props.blocks['home.featured.eyebrow']?.value ?? 'Our Work')
const heading = computed(() => props.blocks['home.featured.heading']?.value ?? 'Featured Work')
</script>

<template>
  <section v-if="hasEvents" class="py-24 md:py-32">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <NuxtLink
          v-for="event in props.events.slice(0, 3)"
          :key="event.id"
          :to="`/portfolio/${event.slug}`"
          class="group relative rounded-[2px] overflow-hidden border border-ivory-200 hover:border-gold-500 transition-colors"
          :aria-label="`Portfolio: ${event.title}`"
        >
          <NuxtImg
            :src="event.coverImageUrl || undefined"
            :alt="event.title || 'Mittal Events portfolio'"
            format="webp"
            width="800"
            height="1000"
            loading="lazy"
            class="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <div class="w-full">
              <h3 class="font-display text-lg font-medium text-ivory-100">{{ event.title }}</h3>
              <p v-if="event.city" class="text-sm text-gold-300">{{ event.city }}</p>
            </div>
          </div>
        </NuxtLink>
      </div>

      <div class="mt-12 text-center">
        <NuxtLink
          to="/portfolio"
          class="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium uppercase tracking-widest text-gold-700 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          View all work
          <span aria-hidden="true">&rarr;</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>