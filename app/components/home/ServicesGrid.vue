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

const MAX_CARDS = 5

const featured = computed(() =>
  [...props.services].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, MAX_CARDS),
)

// md: 4-card fan, lg+: 5-card fan (5th card hidden below lg).
const FAN_CLASSES = [
  'md:-rotate-4 md:translate-y-4 md:z-10 lg:-rotate-6 lg:translate-y-6',
  'md:-rotate-2 md:translate-y-1 md:z-20 lg:-rotate-3 lg:translate-y-2',
  'md:rotate-2 md:translate-y-1 md:z-30 lg:rotate-0 lg:translate-y-0',
  'md:rotate-4 md:translate-y-4 md:z-20 lg:rotate-3 lg:translate-y-2',
  'max-lg:hidden lg:rotate-6 lg:translate-y-6 lg:z-10',
]
</script>

<template>
  <section v-if="featured.length" class="py-12 md:py-16">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-8 text-center md:mb-12">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div
        class="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-8 pt-4 md:mx-auto md:max-w-3xl md:snap-none md:gap-0 md:overflow-visible md:px-0 md:pb-10 md:pt-4 lg:max-w-5xl"
      >
        <NuxtLink
          v-for="(service, index) in featured"
          :key="service.id"
          :to="`/services/${service.slug}`"
          :aria-label="`Service: ${service.name}`"
          :class="[
            'group relative flex h-64.5 w-44 shrink-0 snap-center flex-col justify-between overflow-hidden rounded-2xl border border-gold-700/40 bg-linear-to-b from-ink-600 via-ink-800 to-ink-950 p-4 shadow-xl shadow-ink-950/30',
            'transition-all duration-500 ease-luxe',
            'md:h-68.5 md:w-auto md:flex-1 md:snap-align-none',
            'md:not-first:-ml-5 lg:h-72.5 lg:not-first:-ml-8',
            'hover:border-gold-400 hover:shadow-2xl hover:shadow-gold-500/25',
            'md:hover:z-40 md:hover:-translate-y-4 md:hover:rotate-0 md:hover:scale-105',
            FAN_CLASSES[index],
          ]"
        >
          <!-- Thumbnail paints first so the gold overlays render on top of it. -->
          <NuxtImg
            v-if="service.thumbnailUrl"
            :src="service.thumbnailUrl"
            :alt="service.name"
            format="webp"
            width="400"
            height="600"
            loading="lazy"
            class="absolute inset-0 h-full w-full rounded-2xl object-cover"
          />
          <!-- Bottom scrim keeps the name readable over any uploaded photo. -->
          <span
            v-if="service.thumbnailUrl"
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 bg-linear-to-t from-ink-950/80 via-ink-950/20 to-transparent"
          />
          <div
            v-else
            class="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/50 bg-ink-900/60 text-gold-300 transition-colors duration-500 group-hover:border-gold-300 group-hover:text-gold-200"
          >
            <component :is="resolveIcon(service.icon)" class="h-5 w-5" aria-hidden="true" />
          </div>

          <!-- Gold overlay spans on top of the image -->
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-300 to-transparent"
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 bg-linear-to-t from-gold-900/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 ease-luxe group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-2 rounded-2xl border border-gold-400/15 transition-colors duration-500 group-hover:border-gold-400/50"
          />

          <div class="relative mt-auto">
            <h3 class="font-display text-base font-medium leading-snug text-ivory-100 lg:text-lg">
              {{ service.name }}
            </h3>
            <p
              v-if="service.shortDescription"
              class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-400 transition-all duration-500 ease-luxe md:max-h-0 md:translate-y-2 md:opacity-0 md:group-hover:max-h-10 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:max-h-10 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100"
            >
              {{ service.shortDescription }}
            </p>
            <span class="mt-2 inline-flex min-h-11 items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-gold-300 md:min-h-0">
              Know more
              <span
                aria-hidden="true"
                class="transition-transform duration-500 ease-luxe group-hover:translate-x-1"
              >&rarr;</span>
            </span>
          </div>
        </NuxtLink>
      </div>

      <div class="mt-12 text-center">
        <NuxtLink
          to="/services"
          class="inline-flex min-h-11 items-center gap-2 text-sm font-medium uppercase tracking-widest text-gold-700 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          View all services
          <span aria-hidden="true">&rarr;</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>