<script setup lang="ts">
import { ref, computed } from 'vue'
import EnquiryWizard from '~/components/forms/EnquiryWizard.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import type { EnquiryFormData } from '~/components/forms/EnquiryWizard.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import {
  buildEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '~~/server/utils/whatsapp'
import { useSeo } from '~/composables/useSeo'
import { useToast } from '~/composables/useToast'

const { settings } = useSiteSettings()
const { error: toastError } = useToast()

// REQ-019: DB-driven meta (service area / tagline fallbacks via useSeo).
useSeo({
  title: 'Plan Your Event',
  description: computed(() => settings.value?.serviceArea?.trim() || undefined),
  path: '/enquire',
})

const reference = ref('')
const submitted = ref(false)
const submitting = ref(false)
const submitError = ref('')

// "Continue on WhatsApp" — settings number + the reference returned by
// POST /api/enquiries, shown as-is. Hidden on the honeypot path (no ref).
const whatsappHref = computed(() => {
  if (!reference.value) return ''
  return buildWhatsAppUrl(
    resolveWhatsAppNumber(settings.value),
    buildEnquiryWhatsAppMessage(reference.value),
  )
})

async function handleSubmit(payload: EnquiryFormData) {
  submitting.value = true
  submitError.value = ''

  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null)
      submitError.value = result?.error || `Submission failed (${response.status})`
      toastError('Could not send your enquiry', submitError.value)
      return
    }

    const result = await response.json()
    if (result?.data?.reference) {
      reference.value = result.data.reference
      submitted.value = true
    } else {
      // Honeypot filled — silently ignored, show generic success state
      submitted.value = true
    }
  } catch (error) {
    submitError.value = 'Network error. Please try again.'
    toastError('Could not send your enquiry', submitError.value)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-ivory-50">
    <!-- REQ-019: the wizard's step headings are h2, so the page needs its
         own h1. Visually hidden to avoid redesigning the wizard header. -->
    <h1 class="sr-only">Plan Your Event</h1>
    <template v-if="!submitted">
      <EnquiryWizard
        kind="EVENT"
        standalone
        :submitting="submitting"
        :external-error="submitError || null"
        @submit="handleSubmit"
      />
    </template>

    <!-- Success screen -->
    <section v-else class="py-24 md:py-32 text-center">
      <div class="container mx-auto px-5 md:px-8 max-w-xl">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold-50 mb-8 border border-gold-200">
          <svg class="w-8 h-8 text-gold-700" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 class="font-display text-2xl md:text-3xl text-ink-900 mb-4">Thank you.</h2>
        <p class="text-stone-600 text-lg mb-8">
          Your enquiry reference is <span class="font-sans font-medium text-ink-900">{{ reference || 'Pending' }}</span>.
        </p>
        <p class="text-stone-600 mb-12">
          Our team will contact you on WhatsApp or phone within <strong>1 working day</strong>.
        </p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <BaseButton variant="primary" as="a" href="/">Return Home</BaseButton>
          <BaseButton
            v-if="whatsappHref"
            variant="whatsapp"
            as="a"
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            Continue on WhatsApp
          </BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>
