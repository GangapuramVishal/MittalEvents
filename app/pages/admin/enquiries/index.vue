<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { AdminEnquiryListItem, EnquiryStatus } from '#shared/types'
import {
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
} from '#shared/constants/enquiry'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BasePagination from '~/components/ui/BasePagination.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Enquiries — Mittal Events Admin' })

interface EnquiryListResponse {
  success: boolean
  data: {
    items: AdminEnquiryListItem[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

type BadgeVariant = 'default' | 'gold' | 'success' | 'danger' | 'warning' | 'neutral'

const STATUS_VARIANTS: Record<EnquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  CONTACTED: 'default',
  QUOTATION_SENT: 'warning',
  FINALISED: 'success',
  COMPLETED: 'success',
  LOST: 'danger',
}

/** '' = no filter yet (placeholder), 'ALL' = every status, else a status. */
const statusFilter = ref('')
const searchInput = ref('')
const search = ref('')
const items = ref<AdminEnquiryListItem[]>([])
const total = ref(0)
const page = ref(1)
const totalPages = ref(1)
const pending = ref(true)
const loadError = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

const statusOptions = [
  { value: 'ALL', label: 'All Statuses' },
  ...ENQUIRY_STATUSES.map(status => ({
    value: status,
    label: ENQUIRY_STATUS_LABELS[status],
  })),
]

const hasFilters = computed(
  () => search.value !== '' || (statusFilter.value !== '' && statusFilter.value !== 'ALL'),
)
const resultLabel = computed(() =>
  total.value === 1 ? '1 enquiry' : `${total.value} enquiries`,
)

function statusVariant(status: EnquiryStatus): BadgeVariant {
  return STATUS_VARIANTS[status]
}

/** Dates are stored UTC and rendered in IST (steering.md §17). */
function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

async function loadEnquiries() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<EnquiryListResponse>('/api/admin/enquiries', {
      query: {
        page: page.value,
        limit: 20,
        status: statusFilter.value && statusFilter.value !== 'ALL' ? statusFilter.value : undefined,
        search: search.value || undefined,
      },
    })
    items.value = response.data.items
    total.value = response.data.total
    page.value = response.data.page
    totalPages.value = response.data.totalPages
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    loadError.value =
      payload?.statusMessage ??
      payload?.message ??
      'Enquiries could not be loaded. Please try again.'
    items.value = []
    total.value = 0
  } finally {
    pending.value = false
  }
}

function onPageChange(nextPage: number) {
  page.value = nextPage
}

watch(statusFilter, () => {
  page.value = 1
})

watch(searchInput, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    search.value = value.trim()
    page.value = 1
  }, 300)
})

watch([search, statusFilter, page], loadEnquiries)

onMounted(loadEnquiries)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Enquiries</h2>
      <p class="mt-1 text-sm text-stone-600">
        Triage submissions from the website, newest first.
      </p>
    </div>

    <!-- Filters -->
    <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_220px]">
      <FormField label="Search" html-for="enquiry-search">
        <BaseInput
          id="enquiry-search"
          v-model="searchInput"
          type="search"
          placeholder="Reference, name, phone or email"
          inputmode="search"
        />
      </FormField>
      <FormField label="Status" html-for="enquiry-status-filter">
        <BaseSelect
          id="enquiry-status-filter"
          v-model="statusFilter"
          :options="statusOptions"
          placeholder="Filter by status"
        />
      </FormField>
    </div>

    <!-- Error state -->
    <div
      v-if="loadError && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadEnquiries">Retry</BaseButton>
    </div>

    <!-- List -->
    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white">
      <div class="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-ink-900">All Enquiries</h3>
        <span class="text-xs text-stone-600">{{ resultLabel }}</span>
      </div>

      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 6" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!items.length"
        :title="hasFilters ? 'No enquiries match your filters' : 'No enquiries yet'"
        :description="
          hasFilters
            ? 'Try a different search term or status filter.'
            : 'Enquiries submitted through the website will appear here.'
        "
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Reference</th>
              <th class="px-5 py-3 font-medium">Customer</th>
              <th class="px-5 py-3 font-medium">Phone</th>
              <th class="px-5 py-3 font-medium">Service</th>
              <th class="px-5 py-3 font-medium">Date</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">View</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="enquiry in items"
              :key="enquiry.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3 font-medium text-ink-900">{{ enquiry.reference }}</td>
              <td class="px-5 py-3 text-ink-800">{{ enquiry.name }}</td>
              <td class="px-5 py-3 text-stone-600">{{ enquiry.phone }}</td>
              <td class="px-5 py-3 text-stone-600">{{ enquiry.serviceLabel ?? '—' }}</td>
              <td class="px-5 py-3 text-stone-600">{{ formatDate(enquiry.createdAt) }}</td>
              <td class="px-5 py-3">
                <BaseBadge :variant="statusVariant(enquiry.status)">
                  {{ ENQUIRY_STATUS_LABELS[enquiry.status] }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3 text-right">
                <NuxtLink
                  :to="`/admin/enquiries/${enquiry.id}`"
                  class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
                >
                  View
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!pending && totalPages > 1" class="border-t border-ivory-200 px-5 py-4">
        <BasePagination
          :current-page="page"
          :total-pages="totalPages"
          @page-change="onPageChange"
        />
      </div>
    </section>
  </div>
</template>
