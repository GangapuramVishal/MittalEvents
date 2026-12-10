<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminEnquiryDetail, EnquiryStatus } from '#shared/types'
import {
  ENQUIRY_STATUS_LABELS,
  getAllowedEnquiryTransitions,
} from '#shared/constants/enquiry'
import {
  buildAdminCustomerWhatsAppMessage,
  buildWhatsAppUrl,
} from '~~/server/utils/whatsapp'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Enquiry — Mittal Events Admin' })

interface EnquiryDetailResponse {
  success: boolean
  data: AdminEnquiryDetail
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

const route = useRoute()
const enquiryId = String(route.params.id ?? '')

const enquiry = ref<AdminEnquiryDetail | null>(null)
const pending = ref(true)
const loadError = ref('')
const notFound = ref(false)

const selectedStatus = ref<string>('NEW')
const adminNotes = ref('')
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref('')

/** Current status first (notes-only save), then legal next steps only. */
const statusOptions = computed(() => {
  if (!enquiry.value) return []
  const current = enquiry.value.status
  return [
    { value: current, label: `${ENQUIRY_STATUS_LABELS[current]} (current)` },
    ...getAllowedEnquiryTransitions(current).map(status => ({
      value: status,
      label: ENQUIRY_STATUS_LABELS[status],
    })),
  ]
})

const whatsappHref = computed(() => {
  if (!enquiry.value) return ''
  return buildWhatsAppUrl(
    enquiry.value.phone,
    buildAdminCustomerWhatsAppMessage(enquiry.value.name, enquiry.value.reference),
  )
})

const detailRows = computed(() => {
  const e = enquiry.value
  if (!e) return []
  return [
    { label: 'Reference', value: e.reference },
    { label: 'Kind', value: e.kind === 'GENERAL' ? 'General' : 'Event' },
    { label: 'Service', value: e.service?.name ?? e.serviceLabel ?? '—' },
    { label: 'Event Date', value: e.eventDate ? formatDate(e.eventDate) : '—' },
    { label: 'City / Venue', value: e.cityVenue ?? '—' },
    { label: 'Guests', value: e.guestCount ?? '—' },
    { label: 'Budget Range', value: e.budgetRange ?? '—' },
    { label: 'Email', value: e.email ?? '—' },
    { label: 'Source Page', value: e.sourcePage ?? '—' },
    { label: 'Submitted', value: formatDateTime(e.createdAt) },
  ]
})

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

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

function applyEnquiry(data: AdminEnquiryDetail) {
  enquiry.value = data
  selectedStatus.value = data.status
  adminNotes.value = data.adminNotes ?? ''
}

async function loadEnquiry() {
  pending.value = true
  loadError.value = ''
  notFound.value = false
  try {
    const response = await $fetch<EnquiryDetailResponse>(`/api/admin/enquiries/${enquiryId}`)
    applyEnquiry(response.data)
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    const status = (err as { statusCode?: number }).statusCode
    if (status === 404) {
      notFound.value = true
    }
    loadError.value =
      payload?.statusMessage ??
      payload?.message ??
      'Enquiry could not be loaded. Please try again.'
    enquiry.value = null
  } finally {
    pending.value = false
  }
}

async function saveStatus() {
  saveError.value = ''
  saveSuccess.value = ''
  saving.value = true
  try {
    const response = await $fetch<EnquiryDetailResponse>(`/api/admin/enquiries/${enquiryId}`, {
      method: 'PUT',
      body: {
        status: selectedStatus.value as EnquiryStatus,
        adminNotes: adminNotes.value.trim() || null,
      },
    })
    applyEnquiry(response.data)
    saveSuccess.value = 'Enquiry saved.'
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    saveError.value =
      payload?.statusMessage ??
      payload?.message ??
      'Enquiry could not be saved. Please try again.'
  } finally {
    saving.value = false
  }
}

onMounted(loadEnquiry)
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/enquiries"
      class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
    >
      ← Back to enquiries
    </NuxtLink>

    <!-- Loading state -->
    <div v-if="pending" class="mt-4">
      <BaseSkeleton variant="heading" width="40%" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
    </div>

    <!-- Not found state -->
    <div
      v-else-if="notFound"
      class="mt-4 rounded-[2px] border border-ivory-200 bg-white px-5 py-10 text-center"
    >
      <h2 class="font-display text-xl text-ink-900">Enquiry not found</h2>
      <p class="mt-2 text-sm text-stone-600">
        This enquiry may have been removed. Return to the list to choose another.
      </p>
    </div>

    <!-- Error state -->
    <div
      v-else-if="loadError || !enquiry"
      class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError || 'Enquiry could not be loaded.' }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadEnquiry">Retry</BaseButton>
    </div>

    <template v-else>
      <div class="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 class="font-display text-2xl text-ink-900">{{ enquiry.reference }}</h2>
          <p class="mt-1 text-sm text-stone-600">
            {{ enquiry.name }} · {{ enquiry.phone }} · Submitted {{ formatDateTime(enquiry.createdAt) }}
          </p>
        </div>
        <BaseBadge :variant="statusVariant(enquiry.status)">
          {{ ENQUIRY_STATUS_LABELS[enquiry.status] }}
        </BaseBadge>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <!-- Enquiry card -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-4">
          <h3 class="text-sm font-semibold text-ink-900">Enquiry Details</h3>
          <dl class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            <div v-for="row in detailRows" :key="row.label">
              <dt class="text-xs font-medium uppercase tracking-[0.14em] text-stone-600">
                {{ row.label }}
              </dt>
              <dd class="mt-1 text-sm text-ink-800">{{ row.value }}</dd>
            </div>
          </dl>

          <div class="mt-5 border-t border-ivory-200 pt-4">
            <h4 class="text-xs font-medium uppercase tracking-[0.14em] text-stone-600">Message</h4>
            <p class="mt-2 whitespace-pre-line text-sm text-ink-800">
              {{ enquiry.message ?? '—' }}
            </p>
          </div>

          <!-- Status history audit trail -->
          <div class="mt-5 border-t border-ivory-200 pt-4">
            <h4 class="text-xs font-medium uppercase tracking-[0.14em] text-stone-600">
              Status History
            </h4>
            <ol v-if="enquiry.history.length" class="mt-3 space-y-3">
              <li v-for="entry in enquiry.history" :key="entry.id" class="flex flex-wrap items-center gap-2 text-sm">
                <BaseBadge :variant="statusVariant(entry.status)">
                  {{ ENQUIRY_STATUS_LABELS[entry.status] }}
                </BaseBadge>
                <span class="text-stone-600">{{ formatDateTime(entry.createdAt) }}</span>
                <span v-if="entry.changedByName" class="text-stone-600">by {{ entry.changedByName }}</span>
                <span v-if="entry.note" class="w-full text-ink-800">{{ entry.note }}</span>
              </li>
            </ol>
            <p v-else class="mt-2 text-sm text-stone-600">No status changes recorded.</p>
          </div>
        </section>

        <!-- Triage panel -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-4 self-start">
          <h3 class="text-sm font-semibold text-ink-900">Manage Enquiry</h3>

          <div
            v-if="saveError"
            class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-3 py-2"
            role="alert"
          >
            <p class="text-sm text-danger">{{ saveError }}</p>
          </div>
          <div
            v-if="saveSuccess"
            class="mt-4 rounded-[2px] border border-success/20 bg-success/10 px-3 py-2"
            role="status"
          >
            <p class="text-sm text-success">{{ saveSuccess }}</p>
          </div>

          <form class="mt-4 space-y-4" @submit.prevent="saveStatus">
            <FormField label="Status" html-for="enquiry-status">
              <BaseSelect
                id="enquiry-status"
                v-model="selectedStatus"
                :options="statusOptions"
                :disabled="saving"
                placeholder="Select status"
              />
            </FormField>
            <FormField label="Admin Notes" html-for="enquiry-notes">
              <BaseTextarea
                id="enquiry-notes"
                v-model="adminNotes"
                :disabled="saving"
                :maxlength="2000"
                placeholder="Internal notes (not shown to the customer)"
                aria-label="Admin notes"
              />
            </FormField>
            <BaseButton type="submit" :loading="saving" :disabled="saving">
              Save Status
            </BaseButton>
          </form>

          <div class="mt-5 border-t border-ivory-200 pt-4">
            <BaseButton
              v-if="whatsappHref"
              as="a"
              variant="whatsapp"
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open WhatsApp
            </BaseButton>
            <p class="mt-2 text-xs text-stone-600">
              Opens WhatsApp with a message to {{ enquiry.phone }} about {{ enquiry.reference }}.
              Status changes never send messages automatically.
            </p>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
