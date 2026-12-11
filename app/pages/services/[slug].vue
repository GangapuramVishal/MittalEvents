<script setup lang="ts">
import { computed } from 'vue'
import type { ServiceDetail } from '#shared/types'
import { resolveIcon } from '~/components/home/iconMap'
import { useContent } from '~/composables/useContent'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useSeo } from '~/composables/useSeo'
import {
  buildBreadcrumbSchema,
  buildServiceSchema,
  resolveSiteUrl,
  useStructuredData,
} from '~/composables/useStructuredData'
import {
  buildServiceWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '~~/server/utils/whatsapp'

const route = useRoute()
const { blocks } = useContent()
const { settings } = useSiteSettings()

const { data: serviceData, pending: servicePending } = useFetch<{ success: boolean; data: ServiceDetail }>(
  () => `/api/services/${route.params.slug}`,
  { server: true },
)

const { data: portfolioData } = useFetch<{ success: boolean; data: { id: string; title: string; slug: string; city: string | null; coverImageUrl: string | null }[] }>(
  () => `/api/portfolio?service=${route.params.slug}`,
  { server: true },
)

const service = computed(() => serviceData.value?.data ?? null)
const portfolio = computed(() => portfolioData.value?.data ?? [])
// A failed fetch (unknown slug -> API 404) also renders not-found, so the
// page always has exactly one h1 instead of an empty hero (REQ-019).
const notFound = computed(() => !servicePending.value && !service.value)

// WhatsApp CTA: number from site_settings, service name from the DB record
// (URL-encoded by buildWhatsAppUrl).
const whatsappHref = computed(() => {
  if (!service.value) return ''
  return buildWhatsAppUrl(
    resolveWhatsAppNumber(settings.value),
    buildServiceWhatsAppMessage(service.value.name),
  )
})

// REQ-019: seoTitle/seoDescription when set, else service name + short
// description. OG image is the service hero image when present.
useSeo({
  title: computed(() => service.value?.seoTitle?.trim() || service.value?.name || null),
  description: computed(() =>
    service.value?.seoDescription?.trim()
    || service.value?.shortDescription?.trim()
    || service.value?.tagline?.trim()
    || undefined,
  ),
  path: `/services/${String(route.params.slug ?? '')}`,
  image: computed(() => service.value?.heroImageUrl || null),
  imageAlt: computed(() => service.value?.name || null),
})

const siteUrl = resolveSiteUrl()
useStructuredData(computed(() => (service.value
  ? buildBreadcrumbSchema([
      { name: settings.value?.businessName?.trim() || 'Home', path: '/' },
      { name: 'Services', path: '/services' },
      { name: service.value.name, path: `/services/${service.value.slug}` },
    ], siteUrl)
  : null)))
useStructuredData(computed(() => (service.value
  ? buildServiceSchema(service.value, settings.value, siteUrl)
  : null)))

// Exactly one h1: the hero shows it when there is no hero image; when a
// hero image is present the main heading below becomes the h1 instead.
// Sidebar/capability headings shift one level with it so no level is skipped.
const mainHeadingTag = computed<'h1' | 'h2'>(() =>
  service.value?.heroImageUrl ? 'h1' : 'h2',
)
const sidebarHeadingTag = computed<'h2' | 'h3'>(() =>
  service.value?.heroImageUrl ? 'h2' : 'h3',
)
const capabilityHeadingTag = computed<'h3' | 'h4'>(() =>
  service.value?.heroImageUrl ? 'h3' : 'h4',
)
</script>

<template>
  <div v-if="servicePending" class="container mx-auto px-5 md:px-8 py-20 md:py-32" aria-busy="true" aria-label="Loading service">
    <BaseSkeleton variant="heading" width="45%" />
    <BaseSkeleton variant="rect" width="80%" />
    <BaseSkeleton variant="rect" width="65%" />
    <BaseSkeleton variant="rect" width="70%" />
  </div>

  <div v-else-if="notFound" class="min-h-[600px] flex items-center justify-center">
    <div class="text-center">
      <h1 class="font-display text-2xl md:text-4xl text-ink-900">Service not found</h1>
      <NuxtLink to="/services" class="mt-4 inline-flex min-h-[44px] items-center text-gold-700 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2">
        Browse all services
      </NuxtLink>
    </div>
  </div>

  <section v-else class="relative overflow-hidden">
    <!-- Hero: service image or atmospheric dark placeholder -->
    <div v-if="service?.heroImageUrl" class="relative h-[50vh] md:h-[70vh] w-full">
      <NuxtImg
        :src="service.heroImageUrl"
        :alt="service.name"
        format="webp"
        width="1600"
        height="900"
        class="w-full h-full object-cover"
        sizes="(max-width: 768px) 100vw, 50vw"
      />
    </div>
    <div v-else class="h-[50vh] md:h-[70vh] w-full bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950 flex items-center justify-center">
      <div class="text-center">
        <div class="h-16 w-16 rounded-[2px] border border-gold-500 flex items-center justify-center mx-auto mb-4 text-gold-500">
          <component :is="resolveIcon(service?.icon)" class="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 class="font-display text-3xl md:text-5xl font-medium text-ivory-100 leading-snug">
          {{ service?.name }}
        </h1>
      </div>
    </div>

    <div class="container mx-auto px-5 md:px-8 py-20 md:py-32">
      <div class="grid lg:grid-cols-12 gap-12 md:gap-16">
        <!-- Main content: 8 cols -->
        <div class="lg:col-span-8">
          <EyebrowLabel>{{ service?.name }}</EyebrowLabel>
          <SectionHeading :as="mainHeadingTag" class="mt-4 mb-6">{{ service?.name }}</SectionHeading>
          <p v-if="service?.tagline" class="text-lg md:text-xl text-gold-700 font-medium mb-8">
            {{ service.tagline }}
          </p>
          <p v-if="service?.shortDescription" class="text-lg text-stone-600 leading-relaxed mb-10">
            {{ service.shortDescription }}
          </p>
          <div class="prose prose-invert max-w-none text-stone-600 leading-relaxed" v-html="service?.description"></div>
        </div>

        <!-- Sidebar: 4 cols -->
        <div class="lg:col-span-4">
          <!-- Related capabilities -->
          <div class="mb-12">
            <EyebrowLabel>{{ blocks['home.capabilities.heading']?.value ?? 'Capabilities' }}</EyebrowLabel>
            <SectionHeading class="mt-4 mb-6" :as="sidebarHeadingTag">{{ blocks['home.capabilities.heading']?.value ?? 'Capabilities' }}</SectionHeading>
            <ul class="space-y-4">
              <li
                v-for="cap in service?.capabilities ?? []"
                :key="cap.id"
                class="flex items-start gap-3 rounded-[2px] border border-ivory-200 p-4 hover:border-gold-500 transition-colors"
              >
                <div class="h-8 w-8 flex-shrink-0 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700 mt-0.5">
                  <component :is="resolveIcon(cap.icon)" class="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <component :is="capabilityHeadingTag" class="font-medium text-ink-900">{{ cap.title }}</component>
                  <p class="text-sm text-stone-600">{{ cap.description }}</p>
                </div>
              </li>
            </ul>
          </div>

          <!-- Filtered portfolio gallery -->
          <div v-if="portfolio.length > 0" class="mb-12">
            <EyebrowLabel>Featured Work</EyebrowLabel>
            <SectionHeading class="mt-4 mb-6" :as="sidebarHeadingTag">Related Events</SectionHeading>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NuxtLink
                v-for="item in portfolio.slice(0, 6)"
                :key="item.id"
                :to="`/portfolio/${item.slug}`"
                class="relative block rounded-[2px] overflow-hidden border border-ivory-200 aspect-[4/5]"
                :aria-label="`Portfolio: ${item.title}`"
              >
                <NuxtImg
                  :src="item.coverImageUrl || undefined"
                  :alt="item.title || 'Mittal Events portfolio'"
                  format="webp"
                  width="800"
                  height="1000"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />
              </NuxtLink>
            </div>
          </div>

          <!-- CTA -->
          <div class="pt-8 border-t border-ivory-200">
            <BaseButton as="a" :href="`/enquire?service=${service!.slug}`" variant="primary" class="w-full">
              Plan This Event
            </BaseButton>
            <BaseButton
              v-if="whatsappHref"
              as="a"
              :href="whatsappHref"
              variant="whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full mt-3"
            >
              Chat on WhatsApp
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>