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
    <section class="py-24 md:py-32">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-16 text-center">
          <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
          <SectionHeading as="h1" class="mt-4">{{ heading }}</SectionHeading>
          <p v-if="intro" class="mt-6 text-lg md:text-xl text-stone-600 leading-relaxed max-w-2xl mx-auto">
            {{ intro }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink
            v-for="svc in services"
            :key="svc.id"
            :to="`/services/${svc.slug}`"
            class="group flex flex-col rounded-[2px] border border-ivory-200 bg-white p-8 hover:border-gold-500 hover:-translate-y-[2px] transition-all duration-300"
            :aria-label="`Service: ${svc.name}`"
          >
            <div class="h-14 w-14 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700 mb-5 group-hover:border-gold-400 transition-colors">
              <component :is="resolveIcon(svc.icon)" class="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 class="font-display text-xl font-medium leading-snug text-ink-900 group-hover:text-gold-700 transition-colors">
              {{ svc.name }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-stone-600 line-clamp-3 flex-1">
              {{ svc.shortDescription }}
            </p>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 6 capability cards -->
    <section class="py-24 md:py-32 bg-ivory-100">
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