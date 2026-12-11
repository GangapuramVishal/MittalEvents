<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PortfolioEventDetail } from '#shared/types'
import { usePortfolioDetail } from '~/composables/usePortfolio'
import { useContent } from '~/composables/useContent'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import BaseLightbox from '~/components/ui/BaseLightbox.vue'
import { useSeo } from '~/composables/useSeo'
import { useSiteSettings } from '~/composables/useSiteSettings'
import {
  buildBreadcrumbSchema,
  buildImageGallerySchema,
  resolveSiteUrl,
  useStructuredData,
} from '~/composables/useStructuredData'

const route = useRoute()
const { blocks } = useContent()
const { settings } = useSiteSettings()

const { event, pending, notFound, error } = usePortfolioDetail(
  route.params.slug as string,
)

// A failed fetch (e.g. unknown slug -> API 404) must render the not-found
// state too — otherwise the page is blank with no h1 (REQ-019 heading rule).
const showNotFound = computed(() => notFound.value || !!error.value)

const lightbox = ref(false)
const lightboxSrc = ref('')
const lightboxAlt = ref('')

function openLightbox(src: string, alt: string) {
  lightboxSrc.value = src
  lightboxAlt.value = alt
  lightbox.value = true
}

const eventData = computed<PortfolioEventDetail | null>(() => event.value)
const eyebrow = computed(
  () => blocks.value['portfolio.single.eyebrow']?.value ?? 'Event Details',
)
const heading = computed(
  () => blocks.value['portfolio.single.heading']?.value ?? eventData.value?.title ?? '',
)

function enquireHref() {
  return eventData.value
    ? `/enquire?service=${encodeURIComponent(eventData.value.service?.slug ?? '')}`
    : '/enquire'
}

/** Plain-text meta description from DB copy (summary, else stripped description). */
const metaDescription = computed(() => {
  const summary = eventData.value?.summary?.trim()
  if (summary) return summary
  const raw = eventData.value?.description
    ?.replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw) return undefined
  return raw.length > 160 ? `${raw.slice(0, 157).trimEnd()}...` : raw
})

// REQ-019: title/summary-derived meta; OG image is the genuine cover image.
// ImageGallery is emitted only when genuine images exist (builder returns null otherwise).
useSeo({
  title: computed(() => eventData.value?.title || null),
  description: metaDescription,
  path: `/portfolio/${String(route.params.slug ?? '')}`,
  image: computed(() => eventData.value?.coverImageUrl || null),
  imageAlt: computed(() => eventData.value?.title || null),
})

const siteUrl = resolveSiteUrl()
useStructuredData(computed(() => (eventData.value
  ? buildBreadcrumbSchema([
      { name: settings.value?.businessName?.trim() || 'Home', path: '/' },
      { name: 'Portfolio', path: '/portfolio' },
      { name: eventData.value.title, path: `/portfolio/${eventData.value.slug}` },
    ], siteUrl)
  : null)))
useStructuredData(computed(() => (eventData.value
  ? buildImageGallerySchema(eventData.value, siteUrl)
  : null)))
</script>

<template>
  <div v-if="showNotFound" class="min-h-[600px] flex items-center justify-center">
    <div class="text-center">
      <h1 class="font-display text-2xl md:text-4xl text-ink-900">Event not found</h1>
      <NuxtLink to="/portfolio" class="mt-4 inline-flex min-h-[44px] items-center text-gold-700 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2">
        Browse our portfolio
      </NuxtLink>
    </div>
  </div>

  <section v-else-if="pending" class="container mx-auto px-5 md:px-8 py-20 md:py-32" aria-busy="true" aria-label="Loading event">
    <BaseSkeleton variant="heading" width="45%" />
    <BaseSkeleton variant="rect" width="80%" />
    <BaseSkeleton variant="rect" width="65%" />
    <BaseSkeleton variant="rect" width="70%" />
  </section>

  <section v-else-if="eventData" class="relative overflow-hidden">
    <!-- Cover image -->
    <div v-if="eventData.coverImageUrl" class="relative h-[50vh] md:h-[70vh] w-full">
      <NuxtImg
        :src="eventData.coverImageUrl"
        :alt="eventData.title || 'Mittal Events event'"
        format="webp"
        width="1600"
        height="900"
        class="w-full h-full object-cover"
      />
    </div>

    <div class="container mx-auto px-5 md:px-8 py-20 md:py-32">
      <div class="grid lg:grid-cols-12 gap-12 md:gap-16">
        <!-- Main content: 8 cols -->
        <div class="lg:col-span-8">
          <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
          <SectionHeading as="h1" class="mt-4 mb-6">{{ heading }}</SectionHeading>

          <p v-if="eventData.summary" class="text-lg md:text-xl text-stone-600 leading-relaxed">
            {{ eventData.summary }}
          </p>

          <div v-if="eventData.description" class="mt-6 prose prose-invert max-w-none text-stone-600 leading-relaxed" v-html="eventData.description"></div>

          <div class="mt-12">
            <BaseButton as="a" :href="enquireHref()" variant="primary" class="w-full">
              Enquire about this event
            </BaseButton>
          </div>
        </div>

        <!-- Sidebar: 4 cols -->
        <div class="lg:col-span-4">
          <!-- Image gallery -->
          <div v-if="eventData.images.length > 0" class="mb-12">
            <EyebrowLabel>Gallery</EyebrowLabel>
            <SectionHeading class="mt-4 mb-6" as="h2">Images &amp; Videos</SectionHeading>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                v-for="image in eventData.images"
                :key="image.id"
                class="relative block rounded-[2px] overflow-hidden border border-ivory-200"
              >
                <VideoEmbed
                  v-if="image.kind === 'VIDEO_EMBED' && image.videoProvider && image.videoId"
                  :provider="image.videoProvider"
                  :video-id="image.videoId"
                  :poster="image.thumbUrl ?? undefined"
                  :title="image.caption ?? eventData.title"
                />
                <button
                  v-else
                  type="button"
                  class="block w-full focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
                  :aria-label="`Open image: ${image.caption || eventData.title}`"
                  @click="openLightbox(image.url, image.caption || eventData.title)"
                >
                  <NuxtImg
                    :src="image.url"
                    :alt="image.caption || eventData.title"
                    format="webp"
                    width="800"
                    height="600"
                    class="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              </div>
            </div>
          </div>

          <div v-else class="mb-12 text-center text-stone-600">
            <p>No images or videos for this event yet.</p>
          </div>

          <!-- Enquire CTA -->
          <div class="pt-8 border-t border-ivory-200">
            <BaseButton as="a" :href="enquireHref()" variant="primary" class="w-full">
              Enquire about this event
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <BaseLightbox
      v-if="lightbox"
      :model-value="lightbox"
      :image="lightboxSrc"
      :alt="lightboxAlt"
      @update:model-value="lightbox = false"
    />
  </section>
</template>
