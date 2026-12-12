<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useContent } from '~/composables/useContent'
import BaseButton from '~/components/ui/BaseButton.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import EnquiryWizard from '~/components/forms/EnquiryWizard.vue'
import type { EnquiryFormData } from '~/components/forms/EnquiryWizard.vue'
import {
  buildEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '~~/server/utils/whatsapp'
import { useSeo } from '~/composables/useSeo'
import { useToast } from '~/composables/useToast'

const { settings } = useSiteSettings()
const { blocks } = useContent()
const { error: toastError } = useToast()

const contactEyebrow = computed(() =>
  blocks.value['contact.heading']?.value ?? 'Get in Touch'
)

// REQ-019: DB-driven meta. First heading promoted h2 -> h1 below.
useSeo({
  title: contactEyebrow,
  description: computed(() =>
    blocks.value['contact.note']?.value?.trim()
    || settings.value?.serviceArea?.trim()
    || undefined,
  ),
  path: '/contact',
})
const contactNote = computed(() => blocks.value['contact.note']?.value)

const formattedAddress = computed(() => {
  if (!settings.value) return ''
  const parts = [
    settings.value.addressLine,
    settings.value.city,
    settings.value.state,
    settings.value.pincode,
  ].filter(Boolean).join(', ')
  return parts
})

const phoneNumbers = computed(() => {
  if (!settings.value?.phoneNumbers) return []
  return settings.value.phoneNumbers
    .filter((p) => p.number)
    .map((p) => ({
      label: p.label || 'Phone',
      href: `tel:${p.number.replace(/\D/g, '')}`,
    }))
})

const whatsappNumbers = computed(() => {
  if (!settings.value?.whatsappNumbers) return []
  return settings.value.whatsappNumbers
    .filter((w) => w.number)
    .map((w) => ({
      label: w.label || 'WhatsApp',
      href: `https://wa.me/${w.number.replace(/\D/g, '')}`,
    }))
})

const publicEmail = computed(() => settings.value?.publicEmail || '')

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
      // Honeypot filled — silently ignored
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
  <div class="min-h-screen bg-ivory-50 flex flex-col">
    <!-- Contact Info Section -->
    <!-- pt clears the fixed SiteHeader (~76px); previous py-12/md:py-16
         left the h1 hidden behind the nav bar. -->
    <section class="bg-ink-950 pt-28 pb-12 md:pt-36 md:pb-16 border-b border-white/10">
      <div class="container mx-auto px-5 md:px-8">
        <div class="max-w-2xl mx-auto text-center">
          <SectionHeading as="h1" tone="dark" class="mb-6">
            {{ contactEyebrow }}
          </SectionHeading>
          <GoldRule class="mx-auto mb-12 w-20" />
          <p v-if="formattedAddress" class="text-stone-400 text-lg mb-6">
            {{ formattedAddress }}
          </p>
          <p v-if="contactNote" class="text-stone-400 text-sm mb-12 leading-relaxed">
            {{ contactNote }}
          </p>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div
              v-for="pn in phoneNumbers"
              :key="pn.href"
              class="text-stone-400 text-sm"
            >
              <a :href="pn.href" class="inline-flex min-h-[44px] items-center hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2">
                {{ pn.label }}: {{ pn.href.replace('tel:', '') }}
              </a>
            </div>

            <div v-for="wn in whatsappNumbers" :key="wn.href">
              <a
                :href="wn.href"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-gold-300 hover:text-gold-400 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.52 3.48A11.9 11.9 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.17 1.6 5.98L0 24l6.18-1.62A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.22-3.48-8.52ZM12 22c-1.85 0-3.65-.5-5.22-1.44l-.37-.22-3.67.96.98-3.58-.24-.38A9.94 9.94 0 0 1 2 12c0-5.52 4.48-10 10-10s10 4.48 10 10-4.48 10-10 10Zm5.5-7.44c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.79.37c-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
                {{ wn.label }}
              </a>
            </div>
          </div>

          <a
            v-if="publicEmail"
            :href="`mailto:${publicEmail}`"
            class="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-gold-300 hover:text-gold-400 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          >
            {{ publicEmail }}
          </a>
        </div>
      </div>
    </section>

    <!-- Embedded EnquiryWizard (GENERAL mode) -->
    <section class="py-16 md:py-24">
      <div class="container mx-auto px-5 md:px-8 max-w-2xl">
        <!-- No second heading here (REQ-022): the h1 above is the page
             title; the wizard's own step headings (h2) follow directly. -->
        <EnquiryWizard
          kind="GENERAL"
          :submitting="submitting"
          :external-error="submitError || null"
          @submit="handleSubmit"
        />
      </div>
    </section>

    <!-- Success screen -->
    <section v-if="submitted" class="py-24 md:py-32 text-center">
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
