<script setup lang="ts">
import { computed } from 'vue'
import { usePortfolioList } from '~/composables/usePortfolio'
import { useServices } from '~/composables/useServices'
import { useContent } from '~/composables/useContent'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import BasePagination from '~/components/ui/BasePagination.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import PortfolioCard from '~/components/portfolio/PortfolioCard.vue'
import PortfolioFilter from '~/components/portfolio/PortfolioFilter.vue'
import { useSeo } from '~/composables/useSeo'
import { useSiteSettings } from '~/composables/useSiteSettings'
import {
  buildBreadcrumbSchema,
  resolveSiteUrl,
  useStructuredData,
} from '~/composables/useStructuredData'

definePageMeta({ pageBackdrop: true })

const route = useRoute()
const router = useRouter()

const { services } = useServices()
const { blocks } = useContent()

const serviceFilter = computed(() => {
  const s = route.query.service
  return typeof s === 'string' && s ? s : null
})
const page = computed(() => {
  const p = Number(route.query.page ?? 1)
  return Number.isFinite(p) && p > 0 ? Math.floor(p) : 1
})

const { events, pending, error, meta } = usePortfolioList(serviceFilter, page)

const eyebrow = computed(
  () => blocks.value['portfolio.index.eyebrow']?.value ?? 'Our Work',
)
const heading = computed(
  () => blocks.value['portfolio.index.heading']?.value ?? 'Portfolio',
)
const intro = computed(
  () =>
    blocks.value['portfolio.index.intro']?.value ??
    'A selection of genuine celebrations we have planned and executed.',
)

// REQ-019: meta + breadcrumb. First heading promoted h2 -> h1 below.
const { settings } = useSiteSettings()
useSeo({
  title: computed(() => heading.value),
  description: computed(() => intro.value),
  path: '/portfolio',
})
const siteUrl = resolveSiteUrl()
useStructuredData(computed(() => buildBreadcrumbSchema([
  { name: settings.value?.businessName?.trim() || 'Home', path: '/' },
  { name: heading.value, path: '/portfolio' },
], siteUrl)))

const emptyTitle = computed(
  () => blocks.value['portfolio.index.empty.title']?.value ?? 'Our work is launching soon',
)
const emptyDescription = computed(
  () =>
    blocks.value['portfolio.index.empty.description']?.value ??
    'Enquire to see what we can do.',
)

function selectService(service: string | null) {
  const query: Record<string, string> = {}
  if (service) query.service = service
  else delete query.service
  void router.push({ path: '/portfolio', query })
}

function changePage(next: number) {
  const query: Record<string, string> = { page: String(next) }
  const s = route.query.service
  if (typeof s === 'string' && s) query.service = s
  void router.push({ path: '/portfolio', query })
}
</script>

<template>
  <div>
    <section class="pt-28 pb-12 md:pt-36 md:pb-16">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-12 text-center">
          <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
          <SectionHeading as="h1" class="mt-4">{{ heading }}</SectionHeading>
          <p v-if="intro" class="mt-6 text-lg md:text-xl text-black leading-relaxed max-w-2xl mx-auto">
            {{ intro }}
          </p>

          <div class="mt-16">
            <PortfolioFilter :selected="serviceFilter" :services="services" @select="selectService" />
          </div>
        </div>

        <!-- Skeleton grid while loading -->
        <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <BaseSkeleton v-for="n in 9" :key="n" variant="card" />
        </div>

        <!-- Error state -->
        <div v-else-if="error" class="min-h-[400px] flex flex-col items-center justify-center px-4 text-center">
          <h2 class="font-display text-xl text-ink-900">We could not load our work right now.</h2>
          <p class="mt-2 text-stone-600">Please check your connection and try again.</p>
        </div>

        <!-- Zero-data state: honest coming-soon message, no fabricated events -->
        <div v-else-if="events.length === 0" class="py-24">
          <EmptyState as="h2" :title="emptyTitle" :description="emptyDescription">
            <template #actions>
              <BaseButton as="a" href="/enquire" variant="primary">
                Enquire Now
              </BaseButton>
            </template>
          </EmptyState>
        </div>

        <!-- Filterable grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <PortfolioCard v-for="event in events" :key="event.id" :event="event" />
        </div>

        <div v-if="meta && meta.totalPages > 1" class="mt-12 flex justify-center">
          <BasePagination
            :current-page="page"
            :total-pages="meta.totalPages"
            @page-change="changePage"
          />
        </div>
      </div>
    </section>
  </div>
</template>