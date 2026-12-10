<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminMe, AdminTestimonial } from '#shared/types'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Testimonials — Mittal Events Admin' })

interface TestimonialListResponse {
  success: boolean
  data: AdminTestimonial[]
}

interface TestimonialResponse {
  success: boolean
  data: AdminTestimonial
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const meState = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
const isAdmin = computed(() => meState.value?.me.role === 'ADMIN')

const testimonials = ref<AdminTestimonial[]>([])
const pending = ref(true)
const loadError = ref('')

const editingId = ref<string | null>(null)
const saving = ref(false)
const deletingId = ref<string | null>(null)
const formError = ref('')
const formSuccess = ref('')

const customerName = ref('')
const city = ref('')
const eventType = ref('')
const quote = ref('')
const rating = ref('5')
const source = ref('')
const isPublished = ref(false)
const sortOrder = ref('0')

const ratingOptions = [1, 2, 3, 4, 5].map(value => ({
  value: String(value),
  label: `${value} star${value === 1 ? '' : 's'}`,
}))

const formHeading = computed(() => (editingId.value ? 'Edit Testimonial' : 'New Testimonial'))

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

function resetForm() {
  editingId.value = null
  customerName.value = ''
  city.value = ''
  eventType.value = ''
  quote.value = ''
  rating.value = '5'
  source.value = ''
  isPublished.value = false
  sortOrder.value = '0'
}

function startEdit(testimonial: AdminTestimonial) {
  editingId.value = testimonial.id
  customerName.value = testimonial.customerName
  city.value = testimonial.city ?? ''
  eventType.value = testimonial.eventType ?? ''
  quote.value = testimonial.quote
  rating.value = String(testimonial.rating)
  source.value = testimonial.source ?? ''
  isPublished.value = testimonial.isPublished
  sortOrder.value = String(testimonial.sortOrder)
  formError.value = ''
  formSuccess.value = ''
}

async function loadTestimonials() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<TestimonialListResponse>('/api/admin/testimonials')
    testimonials.value = response.data
  } catch (err) {
    loadError.value = apiErrorMessage(err, 'Testimonials could not be loaded. Please try again.')
    testimonials.value = []
  } finally {
    pending.value = false
  }
}

async function saveTestimonial() {
  formError.value = ''
  formSuccess.value = ''

  const ratingValue = Number(rating.value)
  const order = Number(sortOrder.value)
  if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
    formError.value = 'Rating must be between 1 and 5.'
    return
  }
  if (!Number.isInteger(order) || order < 0) {
    formError.value = 'Sort order must be a whole number of 0 or more.'
    return
  }

  const body = {
    customerName: customerName.value.trim(),
    city: city.value.trim() || null,
    eventType: eventType.value.trim() || null,
    quote: quote.value.trim(),
    rating: ratingValue,
    source: source.value.trim() || null,
    isPublished: isPublished.value,
    sortOrder: order,
  }

  saving.value = true
  try {
    if (editingId.value) {
      await $fetch<TestimonialResponse>(`/api/admin/testimonials/${editingId.value}`, {
        method: 'PUT',
        body,
      })
      formSuccess.value = 'Testimonial saved.'
    } else {
      await $fetch<TestimonialResponse>('/api/admin/testimonials', { method: 'POST', body })
      formSuccess.value = 'Testimonial created.'
    }
    resetForm()
    await loadTestimonials()
  } catch (err) {
    formError.value = apiErrorMessage(err, 'Testimonial could not be saved. Please try again.')
  } finally {
    saving.value = false
  }
}

async function deleteTestimonial(testimonial: AdminTestimonial) {
  if (!window.confirm(`Delete testimonial from "${testimonial.customerName}"? This cannot be undone.`)) return
  deletingId.value = testimonial.id
  formError.value = ''
  try {
    await $fetch(`/api/admin/testimonials/${testimonial.id}`, { method: 'DELETE' })
    if (editingId.value === testimonial.id) resetForm()
    await loadTestimonials()
  } catch (err) {
    formError.value = apiErrorMessage(err, 'Testimonial could not be deleted. Please try again.')
  } finally {
    deletingId.value = null
  }
}

onMounted(loadTestimonials)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Testimonials</h2>
      <p class="mt-1 text-sm text-stone-600">
        Only published testimonials appear on the website. Never add a quote the customer did not give.
      </p>
    </div>

    <div
      v-if="loadError && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadTestimonials">Retry</BaseButton>
    </div>

    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white">
      <div class="border-b border-ivory-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-ink-900">All Testimonials</h3>
      </div>

      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 4" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!testimonials.length"
        title="No testimonials yet"
        description="Add a testimonial only once a real customer has given one. Unpublished entries stay hidden."
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Customer</th>
              <th class="px-5 py-3 font-medium">Event</th>
              <th class="px-5 py-3 font-medium">Rating</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="testimonial in testimonials"
              :key="testimonial.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3">
                <p class="font-medium text-ink-900">{{ testimonial.customerName }}</p>
                <p class="text-stone-600">“{{ testimonial.quote }}”</p>
              </td>
              <td class="px-5 py-3 text-stone-600">
                {{ testimonial.eventType ?? '—' }}<span v-if="testimonial.city"> · {{ testimonial.city }}</span>
              </td>
              <td class="px-5 py-3 text-stone-600">{{ testimonial.rating }}/5</td>
              <td class="px-5 py-3">
                <BaseBadge :variant="testimonial.isPublished ? 'success' : 'neutral'">
                  {{ testimonial.isPublished ? 'Published' : 'Hidden' }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3">
                <div class="flex justify-end gap-2">
                  <BaseButton type="button" variant="ghost" size="sm" :disabled="saving" @click="startEdit(testimonial)">
                    Edit
                  </BaseButton>
                  <BaseButton
                    v-if="isAdmin"
                    type="button"
                    variant="ghost"
                    size="sm"
                    :loading="deletingId === testimonial.id"
                    :disabled="saving || deletingId !== null"
                    @click="deleteTestimonial(testimonial)"
                  >
                    Delete
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Create / edit form -->
    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
      <h3 class="font-display text-xl text-ink-900">{{ formHeading }}</h3>

      <div v-if="formError" class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-3 py-2" role="alert">
        <p class="text-sm text-danger">{{ formError }}</p>
      </div>
      <div v-if="formSuccess" class="mt-4 rounded-[2px] border border-success/20 bg-success/10 px-3 py-2" role="status">
        <p class="text-sm text-success">{{ formSuccess }}</p>
      </div>

      <form class="mt-4 space-y-4" @submit.prevent="saveTestimonial">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Customer Name" html-for="testimonial-name" required>
            <BaseInput id="testimonial-name" v-model="customerName" :maxlength="120" :disabled="saving" />
          </FormField>
          <FormField label="City" html-for="testimonial-city">
            <BaseInput id="testimonial-city" v-model="city" :maxlength="120" :disabled="saving" />
          </FormField>
        </div>

        <FormField label="Quote" html-for="testimonial-quote" required>
          <BaseTextarea id="testimonial-quote" v-model="quote" :rows="4" :maxlength="1000" :disabled="saving" />
        </FormField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField label="Event Type" html-for="testimonial-event-type">
            <BaseInput id="testimonial-event-type" v-model="eventType" :maxlength="120" :disabled="saving" />
          </FormField>
          <FormField label="Rating" html-for="testimonial-rating">
            <BaseSelect id="testimonial-rating" v-model="rating" :options="ratingOptions" :disabled="saving" />
          </FormField>
          <FormField label="Sort Order" html-for="testimonial-sort">
            <BaseInput id="testimonial-sort" v-model="sortOrder" type="number" inputmode="numeric" :disabled="saving" />
          </FormField>
        </div>

        <FormField label="Source" html-for="testimonial-source">
          <BaseInput id="testimonial-source" v-model="source" placeholder="Google review, WhatsApp message, email…" :maxlength="255" :disabled="saving" />
        </FormField>

        <BaseCheckbox v-model="isPublished" label="Published (visible on the website)" :disabled="saving" />

        <div class="flex flex-wrap gap-3">
          <BaseButton type="submit" :loading="saving" :disabled="saving">
            {{ editingId ? 'Save Testimonial' : 'Create Testimonial' }}
          </BaseButton>
          <BaseButton v-if="editingId" type="button" variant="secondary" :disabled="saving" @click="resetForm">
            Cancel Edit
          </BaseButton>
        </div>
      </form>
    </section>
  </div>
</template>
