<script setup lang="ts">
import { computed } from 'vue'
import type { PortfolioEventSummary } from '#shared/types'

interface Props {
  event: PortfolioEventSummary
  // Card sits directly under the portfolio index h1 (default h2, no skip).
  headingAs?: 'h2' | 'h3'
}

const props = withDefaults(defineProps<Props>(), { headingAs: 'h2' })

const eventTypeLabel = computed(() => props.event.service?.name ?? null)
</script>

<template>
  <NuxtLink
    :to="`/portfolio/${props.event.slug}`"
    class="group relative block rounded-[2px] overflow-hidden border border-ivory-200 bg-white aspect-[4/5] hover:border-gold-500 hover:-translate-y-[2px] transition-all duration-300"
    :aria-label="`Portfolio: ${props.event.title}`"
  >
    <NuxtImg
      :src="props.event.coverImageUrl || undefined"
      :alt="props.event.title || 'Mittal Events portfolio'"
      format="webp"
      width="800"
      height="1000"
      class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      loading="lazy"
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
    />

    <div class="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 pointer-events-none">
      <div v-if="eventTypeLabel" class="mb-1">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-ink-950/80 text-gold-300 text-xs font-medium font-sans tracking-wide">
          {{ eventTypeLabel }}
        </span>
      </div>
      <component :is="props.headingAs" class="font-display text-lg font-medium text-ivory-100 leading-snug">
        {{ props.event.title }}
      </component>
      <p v-if="props.event.city" class="mt-1 text-sm text-gold-300">{{ props.event.city }}</p>
    </div>
  </NuxtLink>
</template>