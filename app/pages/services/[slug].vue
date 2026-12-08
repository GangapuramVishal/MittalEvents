<script setup lang="ts">
import { computed } from 'vue'
import type { ServiceDetail } from '#shared/types'
import { resolveIcon } from '~/components/home/iconMap'
import { useContent } from '~/composables/useContent'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import {
  buildServiceWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '~~/server/utils/whatsapp'

const route = useRoute()
const { blocks } = useContent()
const { settings } = useSiteSettings()

const { data: serviceData, pending: servicePending, error: serviceError } = useFetch<{ success: boolean; data: ServiceDetail }>(
  () => `/api/services/${route.params.slug}`,
  { server: true },
)

const { data: portfolioData } = useFetch<{ success: boolean; data: { id: string; title: string; slug: string; city: string | null; coverImageUrl: string | null }[] }>(
  () => `/api/portfolio?service=${route.params.slug}`,
  { server: true },
)

const service = computed(() => serviceData.value?.data ?? null)
const portfolio = computed(() => portfolioData.value?.data ?? [])
const notFound = computed(() => !servicePending.value && !serviceError.value && !service.value)

// WhatsApp CTA: number from site_settings, service name from the DB record
// (URL-encoded by buildWhatsAppUrl).
const whatsappHref = computed(() => {
  if (!service.value) return ''
  return buildWhatsAppUrl(
    resolveWhatsAppNumber(settings.value),
    buildServiceWhatsAppMessage(service.value.name),
  )
})
</script>

<template>
  <div v-if="servicePending" class="min-h-[600px] flex items-center justify-center">
    <div class="text-center">
      <div class="h-16 w-full max-w-md mx-auto mb-4 animate-pulse bg-ivory-100 rounded-[2px]" />
      <div class="h-6 w-1/3 mx-auto mb-2 animate-pulse bg-ivory-100 rounded-[2px]" />
      <div class="h-6 w-1/2 mx-auto animate-pulse bg-ivory-100 rounded-[2px]" />
    </div>
  </div>

  <div v-else-if="notFound" class="min-h-[600px] flex items-center justify-center">
    <div class="text-center">
      <h1 class="font-display text-2xl md:text-4xl text-ink-900">Service not found</h1>
      <NuxtLink to="/services" class="mt-4 inline-block text-gold-600 hover:text-gold-500 transition-colors">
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
          <SectionHeading class="mt-4 mb-6">{{ service?.name }}</SectionHeading>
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
            <SectionHeading class="mt-4 mb-6" as="h3">{{ blocks['home.capabilities.heading']?.value ?? 'Capabilities' }}</SectionHeading>
            <ul class="space-y-4">
              <li
                v-for="cap in service?.capabilities ?? []"
                :key="cap.id"
                class="flex items-start gap-3 rounded-[2px] border border-ivory-200 p-4 hover:border-gold-500 transition-colors"
              >
                <div class="h-8 w-8 flex-shrink-0 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-500 mt-0.5">
                  <component :is="resolveIcon(cap.icon)" class="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h4 class="font-medium text-ink-900">{{ cap.title }}</h4>
                  <p class="text-sm text-stone-600">{{ cap.description }}</p>
                </div>
              </li>
            </ul>
          </div>

          <!-- Filtered portfolio gallery -->
          <div v-if="portfolio.length > 0" class="mb-12">
            <EyebrowLabel>Featured Work</EyebrowLabel>
            <SectionHeading class="mt-4 mb-6" as="h3">Related Events</SectionHeading>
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