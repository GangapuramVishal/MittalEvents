<script setup lang="ts">
import { ref, computed } from 'vue'
import EnquiryWizard from '~/components/forms/EnquiryWizard.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import type { EnquiryFormData } from '~/components/forms/EnquiryWizard.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import {
  buildEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '~~/server/utils/whatsapp'
import { useSeo } from '~/composables/useSeo'
import { useToast } from '~/composables/useToast'

definePageMeta({ pageBackdrop: true })

const { settings } = useSiteSettings()
const { error: toastError } = useToast()

// REQ-019: DB-driven meta (service area / tagline fallbacks via useSeo).
useSeo({
  title: 'Plan Your Event',
  description: computed(() => settings.value?.serviceArea?.trim() || undefined),
  path: '/enquire',
})

// Reply window shown on the success screen comes from site_settings.
const replyDays = computed(() => settings.value?.enquiryAutoReplyDays ?? 1)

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
  <div>
    <template v-if="!submitted">
      <!-- Page header. REQ-019/022: the wizard's step headings are h2, so
           the h1 lives here — visible now rather than sr-only. pt clears
           the fixed SiteHeader; the wizard itself adds no top padding. -->
      <section class="pt-28 pb-8 md:pt-36 md:pb-10">
        <div class="container mx-auto max-w-2xl px-5 md:px-8">
          <div class="text-center">
            <EyebrowLabel>Enquiry</EyebrowLabel>
            <SectionHeading as="h1" class="mt-4 text-3xl md:text-5xl">
              Plan Your Event
            </SectionHeading>
            <GoldRule class="mx-auto mt-8 w-20" />
            <p class="mt-8 text-base leading-relaxed text-black">
              Three short steps. No obligation — we reply with a tailored plan.
            </p>
          </div>
        </div>
      </section>

      <EnquiryWizard
        kind="EVENT"
        standalone
        :submitting="submitting"
        :external-error="submitError || null"
        @submit="handleSubmit"
      />
    </template>

    <!-- Success screen. Carries its own top clearance because it replaces
         the header above. -->
    <section v-else class="pt-28 pb-16 md:pt-36 md:pb-24">
      <div class="container mx-auto max-w-2xl px-5 md:px-8">
        <div class="rounded-[2px] border border-ivory-200 bg-white p-6 text-center md:p-10">
          <div class="mb-2 inline-flex h-16 w-16 items-center justify-center rounded-full border border-gold-200 bg-gold-50">
            <svg class="h-8 w-8 text-gold-700" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 class="mt-6 font-display text-2xl text-ink-900 md:text-3xl">Thank you.</h1>
          <GoldRule class="mx-auto my-6 w-20" />
          <p class="text-base text-stone-600 md:text-lg">
            Your enquiry reference is
            <span class="font-sans font-medium text-ink-900">{{ reference || 'Pending' }}</span>.
          </p>
          <p class="mt-4 text-sm leading-relaxed text-stone-600">
            Our team will contact you on WhatsApp or phone within
            <strong class="font-medium text-ink-800">
              {{ replyDays }} working day<template v-if="replyDays !== 1">s</template>
            </strong>.
          </p>

          <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <BaseButton variant="primary" as="a" href="/" class="w-full sm:w-auto">
              Return Home
            </BaseButton>
            <BaseButton
              v-if="whatsappHref"
              variant="whatsapp"
              as="a"
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full sm:w-auto"
            >
              Continue on WhatsApp
            </BaseButton>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
