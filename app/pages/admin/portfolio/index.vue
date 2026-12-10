<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminPortfolioListItem } from '#shared/types'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Portfolio — Mittal Events Admin' })

interface PortfolioListResponse {
  success: boolean
  data: AdminPortfolioListItem[]
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const events = ref<AdminPortfolioListItem[]>([])
const pending = ref(true)
const loadError = ref('')
const search = ref('')

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return events.value
  return events.value.filter(event =>
    event.title.toLowerCase().includes(term) ||
    event.slug.toLowerCase().includes(term) ||
    (event.city ?? '').toLowerCase().includes(term),
  )
})

async function loadEvents() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<PortfolioListResponse>('/api/admin/portfolio')
    events.value = response.data
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    loadError.value =
      payload?.statusMessage ??
      payload?.message ??
      'Portfolio events could not be loaded. Please try again.'
    events.value = []
  } finally {
    pending.value = false
  }
}

onMounted(loadEvents)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="font-display text-2xl text-ink-900">Portfolio</h2>
        <p class="mt-1 text-sm text-stone-600">
          Genuine past events only. Hidden events never appear on the website.
        </p>
      </div>
      <BaseButton as="a" href="/admin/portfolio/new">New Portfolio Event</BaseButton>
    </div>

    <div class="mt-6 max-w-md">
      <FormField label="Search" html-for="portfolio-search">
        <BaseInput
          id="portfolio-search"
          v-model="search"
          type="search"
          placeholder="Title, slug or city"
          inputmode="search"
        />
      </FormField>
    </div>

    <div
      v-if="loadError && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadEvents">Retry</BaseButton>
    </div>

    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white">
      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 5" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!filtered.length"
        :title="search ? 'No events match your search' : 'No portfolio events yet'"
        :description="
          search
            ? 'Try a different title, slug or city.'
            : 'Add the first genuine past event with [New Portfolio Event].'
        "
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Title</th>
              <th class="px-5 py-3 font-medium">Service</th>
              <th class="px-5 py-3 font-medium">City</th>
              <th class="px-5 py-3 font-medium">Featured</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="event in filtered"
              :key="event.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3 font-medium text-ink-900">{{ event.title }}</td>
              <td class="px-5 py-3 text-stone-600">{{ event.service?.name ?? '—' }}</td>
              <td class="px-5 py-3 text-stone-600">{{ event.city ?? '—' }}</td>
              <td class="px-5 py-3">
                <BaseBadge v-if="event.isFeatured" variant="gold">Featured</BaseBadge>
                <span v-else class="text-stone-600">—</span>
              </td>
              <td class="px-5 py-3">
                <BaseBadge :variant="event.isActive ? 'success' : 'neutral'">
                  {{ event.isActive ? 'Published' : 'Hidden' }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3 text-right">
                <NuxtLink
                  :to="`/admin/portfolio/${event.id}`"
                  class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
                >
                  Edit
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
