<script setup lang="ts">
import { computed } from 'vue'
import { useServices } from '~/composables/useServices'
import { useCapabilities } from '~/composables/useCapabilities'
import { useContent } from '~/composables/useContent'
import { useSiteSettings } from '~/composables/useSiteSettings'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import CtaBand from '~/components/home/CtaBand.vue'
import { resolveIcon } from '~/components/home/iconMap'
import { useSeo } from '~/composables/useSeo'
import {
  buildBreadcrumbSchema,
  resolveSiteUrl,
  useStructuredData,
} from '~/composables/useStructuredData'

definePageMeta({ pageBackdrop: true })

const { services } = useServices()
const { capabilities } = useCapabilities()
const { blocks } = useContent()
const { settings } = useSiteSettings()

const eyebrow = computed(() => blocks.value['services.index.eyebrow']?.value ?? 'Our Offerings')
const heading = computed(() => blocks.value['services.index.heading']?.value ?? 'Our Services')
const intro = computed(() => blocks.value['services.index.intro']?.value ?? 'Every celebration is unique. We plan and execute each occasion end to end — from concept to the final celebration.')
const capEyebrow = computed(() => blocks.value['home.capabilities.eyebrow']?.value ?? 'What We Offer')
const capHeading = computed(() => blocks.value['home.capabilities.heading']?.value ?? 'Our Capabilities')

// REQ-019: meta + breadcrumb. First heading promoted h2 -> h1 (one h1 per page).
useSeo({
  title: computed(() => heading.value),
  description: computed(() => intro.value),
  path: '/services',
})
const siteUrl = resolveSiteUrl()
useStructuredData(computed(() => buildBreadcrumbSchema([
  { name: settings.value?.businessName?.trim() || 'Home', path: '/' },
  { name: heading.value, path: '/services' },
], siteUrl)))
</script>

<template>
  <div>
    <!-- Intro + 3x3 service grid -->
    <section class="pt-28 pb-12 md:pt-36 md:pb-16">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-16 text-center">
          <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
          <SectionHeading as="h1" class="mt-4">{{ heading }}</SectionHeading>
          <p v-if="intro" class="mt-6 text-lg md:text-xl text-black leading-relaxed max-w-2xl mx-auto">
            {{ intro }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink
            v-for="svc in services"
            :key="svc.id"
            :to="`/services/${svc.slug}`"
            class="group relative flex min-h-64 flex-col justify-between gap-8 overflow-hidden rounded-xs border border-gold-700/40 bg-linear-to-b from-ink-600 via-ink-800 to-ink-950 p-6 shadow-xl shadow-ink-950/30 transition-all duration-500 ease-luxe hover:-translate-y-1 hover:border-gold-400 hover:shadow-2xl hover:shadow-gold-500/25 md:min-h-72 md:p-8"
            :aria-label="`Service: ${svc.name}`"
          >
            <template v-if="svc.thumbnailUrl">
              <NuxtImg
                :src="svc.thumbnailUrl"
                :alt="svc.name"
                format="webp"
                width="800"
                height="600"
                loading="lazy"
                class="absolute inset-0 h-full w-full rounded-xs object-cover"
              />
              <!-- Gradient overlay keeps ivory/stone text readable across the card -->
              <span
                aria-hidden="true"
                class="pointer-events-none absolute inset-0 bg-linear-to-b from-ink-950/80 via-ink-950/50 to-ink-950/80"
              />
            </template>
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
              class="pointer-events-none absolute inset-2 rounded-xs border border-gold-400/15 transition-colors duration-500 group-hover:border-gold-400/50"
            />

            <div
              v-if="!svc.thumbnailUrl"
              class="relative flex h-12 w-12 items-center justify-center rounded-xs border border-gold-500/50 bg-ink-900/60 text-gold-300 transition-colors duration-500 group-hover:border-gold-300 group-hover:text-gold-200"
            >
              <component :is="resolveIcon(svc.icon)" class="h-6 w-6" aria-hidden="true" />
            </div>

            <div class="relative mt-auto">
              <h2 class="font-display text-xl font-medium leading-snug text-ivory-100">
                {{ svc.name }}
              </h2>
              <p
                v-if="svc.shortDescription"
                class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-400 transition-all duration-500 ease-luxe md:max-h-0 md:translate-y-2 md:opacity-0 md:group-hover:max-h-10 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:max-h-10 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100"
              >
                {{ svc.shortDescription }}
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
      </div>
    </section>

    <!-- 6 capability cards -->
    <section class="py-12 md:py-16 bg-ivory-100">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-12 text-center">
          <EyebrowLabel>{{ capEyebrow }}</EyebrowLabel>
          <SectionHeading class="mt-4">{{ capHeading }}</SectionHeading>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div
            v-for="cap in capabilities.slice(0, 6)"
            :key="cap.id"
            class="rounded-[2px] border border-ivory-200 bg-white p-8 hover:border-gold-500 transition-colors duration-300"
          >
            <div class="h-12 w-12 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700 mb-5">
              <component :is="resolveIcon(cap.icon)" class="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 class="font-display text-lg font-medium leading-snug text-ink-900">{{ cap.title }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-stone-600">{{ cap.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA band -->
    <CtaBand :settings="settings" :blocks="blocks" />
  </div>
</template>