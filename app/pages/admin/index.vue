<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { DashboardData, EnquiryStatus } from '#shared/types'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Dashboard — Mittal Events Admin' })

interface DashboardResponse {
  success: boolean
  data: DashboardData
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

type BadgeVariant = 'default' | 'gold' | 'success' | 'danger' | 'warning' | 'neutral'

const data = ref<DashboardData | null>(null)
const pending = ref(true)
const error = ref('')

const stats = computed(() => [
  { label: 'New Enquiries Today', value: data.value?.newEnquiriesToday ?? 0 },
  { label: 'Total Enquiries', value: data.value?.totalEnquiries ?? 0 },
  { label: 'Active Services', value: data.value?.activeServices ?? 0 },
  { label: 'Published Portfolio Events', value: data.value?.publishedPortfolioEvents ?? 0 },
])

const recentEnquiries = computed(() => data.value?.recentEnquiries ?? [])

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUOTATION_SENT: 'Quotation Sent',
  FINALISED: 'Finalised',
  COMPLETED: 'Completed',
  LOST: 'Lost',
}

const STATUS_VARIANTS: Record<EnquiryStatus, BadgeVariant> = {
  NEW: 'gold',
  CONTACTED: 'default',
  QUOTATION_SENT: 'warning',
  FINALISED: 'success',
  COMPLETED: 'success',
  LOST: 'danger',
}

function statusLabel(status: EnquiryStatus): string {
  return STATUS_LABELS[status] ?? status
}

function statusVariant(status: EnquiryStatus): BadgeVariant {
  return STATUS_VARIANTS[status] ?? 'default'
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

async function loadDashboard() {
  pending.value = true
  error.value = ''
  try {
    const response = await $fetch<DashboardResponse>('/api/admin/dashboard')
    data.value = response.data
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    error.value =
      payload?.statusMessage ??
      payload?.message ??
      'Dashboard could not be loaded. Please try again.'
    data.value = null
  } finally {
    pending.value = false
  }
}

onMounted(loadDashboard)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="font-display text-2xl text-ink-900">Dashboard</h2>
        <p class="mt-1 text-sm text-stone-600">Overview of enquiries and published content.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <BaseButton as="a" href="/admin/enquiries">New Enquiry</BaseButton>
        <BaseButton as="a" href="/admin/portfolio" variant="secondary">New Portfolio</BaseButton>
        <BaseButton as="a" href="/admin/services" variant="secondary">New Service</BaseButton>
      </div>
    </div>

    <!-- Error state -->
    <div
      v-if="error && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ error }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadDashboard">Retry</BaseButton>
    </div>

    <!-- Stat cards -->
    <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <template v-if="pending">
        <div
          v-for="i in 4"
          :key="i"
          class="rounded-[2px] border border-ivory-200 bg-white p-5"
        >
          <BaseSkeleton variant="text" :lines="1" width="60%" />
          <BaseSkeleton variant="heading" width="40%" />
        </div>
      </template>
      <div
        v-else
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-[2px] border border-ivory-200 bg-white p-5"
      >
        <p class="text-xs font-medium uppercase tracking-[0.14em] text-stone-600">
          {{ stat.label }}
        </p>
        <p class="mt-2 font-display text-4xl text-ink-900">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Recent enquiries -->
    <section class="mt-8 rounded-[2px] border border-ivory-200 bg-white">
      <div class="border-b border-ivory-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-ink-900">Recent Enquiries</h3>
      </div>

      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 5" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!recentEnquiries.length"
        title="No enquiries yet"
        description="Enquiries submitted through the website will appear here."
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Reference</th>
              <th class="px-5 py-3 font-medium">Name</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium">Date</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">View</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="enquiry in recentEnquiries"
              :key="enquiry.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3 font-medium text-ink-900">{{ enquiry.reference }}</td>
              <td class="px-5 py-3 text-ink-800">{{ enquiry.name }}</td>
              <td class="px-5 py-3">
                <BaseBadge :variant="statusVariant(enquiry.status)">
                  {{ statusLabel(enquiry.status) }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3 text-stone-600">{{ formatDate(enquiry.createdAt) }}</td>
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
    </section>
  </div>
</template>
