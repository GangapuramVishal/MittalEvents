<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { PhoneRef, SiteSetting } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import FormField from '~/components/ui/FormField.vue'
import { useToast } from '~/composables/useToast'

const { success: toastSuccess, error: toastError } = useToast()

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Settings — Mittal Events Admin' })

interface SettingsResponse {
  success: boolean
  data: SiteSetting
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const pending = ref(true)
const loadError = ref('')
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref('')

const businessName = ref('')
const tagline = ref('')
const primaryPhone = ref('')
const phoneNumbers = ref<PhoneRef[]>([])
const whatsappNumbers = ref<PhoneRef[]>([])
const publicEmail = ref('')
const notificationEmail = ref('')
const addressLine = ref('')
const city = ref('')
const state = ref('')
const pincode = ref('')
const serviceArea = ref('')
const mapEmbedUrl = ref('')
const instagramUrl = ref('')
const facebookUrl = ref('')
const youtubeUrl = ref('')
const whatsappDefaultMessage = ref('')
const enquiryAutoReplyDays = ref('1')
const gaMeasurementId = ref('')
const gscVerification = ref('')

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

function applySettings(data: SiteSetting) {
  businessName.value = data.businessName
  tagline.value = data.tagline
  primaryPhone.value = data.primaryPhone ?? ''
  phoneNumbers.value = (data.phoneNumbers ?? []).map(entry => ({ ...entry }))
  whatsappNumbers.value = (data.whatsappNumbers ?? []).map(entry => ({ ...entry }))
  publicEmail.value = data.publicEmail ?? ''
  notificationEmail.value = data.notificationEmail ?? ''
  addressLine.value = data.addressLine ?? ''
  city.value = data.city ?? ''
  state.value = data.state ?? ''
  pincode.value = data.pincode ?? ''
  serviceArea.value = data.serviceArea ?? ''
  mapEmbedUrl.value = data.mapEmbedUrl ?? ''
  instagramUrl.value = data.instagramUrl ?? ''
  facebookUrl.value = data.facebookUrl ?? ''
  youtubeUrl.value = data.youtubeUrl ?? ''
  whatsappDefaultMessage.value = data.whatsappDefaultMessage ?? ''
  enquiryAutoReplyDays.value = String(data.enquiryAutoReplyDays ?? 1)
  gaMeasurementId.value = data.gaMeasurementId ?? ''
  gscVerification.value = data.gscVerification ?? ''
}

function addNumber(list: PhoneRef[]) {
  list.push({ number: '', label: '' })
}

function removeNumber(list: PhoneRef[], index: number) {
  list.splice(index, 1)
}

async function loadSettings() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<SettingsResponse>('/api/admin/settings')
    applySettings(response.data)
  } catch (err) {
    loadError.value = apiErrorMessage(err, 'Settings could not be loaded. Please try again.')
  } finally {
    pending.value = false
  }
}

async function saveSettings() {
  saveError.value = ''
  saveSuccess.value = ''

  const days = Number(enquiryAutoReplyDays.value)
  if (!Number.isInteger(days) || days < 0 || days > 30) {
    saveError.value = 'Auto-reply days must be a whole number between 0 and 30.'
    return
  }

  const body = {
    businessName: businessName.value.trim(),
    tagline: tagline.value.trim(),
    primaryPhone: primaryPhone.value.trim(),
    phoneNumbers: phoneNumbers.value.map(entry => ({ number: entry.number.trim(), label: entry.label.trim() })),
    whatsappNumbers: whatsappNumbers.value.map(entry => ({ number: entry.number.trim(), label: entry.label.trim() })),
    publicEmail: publicEmail.value.trim(),
    notificationEmail: notificationEmail.value.trim(),
    addressLine: addressLine.value.trim() || null,
    city: city.value.trim() || null,
    state: state.value.trim() || null,
    pincode: pincode.value.trim() || null,
    serviceArea: serviceArea.value.trim() || null,
    mapEmbedUrl: mapEmbedUrl.value.trim() || null,
    instagramUrl: instagramUrl.value.trim() || null,
    facebookUrl: facebookUrl.value.trim() || null,
    youtubeUrl: youtubeUrl.value.trim() || null,
    whatsappDefaultMessage: whatsappDefaultMessage.value.trim() || null,
    enquiryAutoReplyDays: days,
    gaMeasurementId: gaMeasurementId.value.trim() || null,
    gscVerification: gscVerification.value.trim() || null,
  }

  saving.value = true
  try {
    const response = await $fetch<SettingsResponse>('/api/admin/settings', {
      method: 'PUT',
      body,
    })
    applySettings(response.data)
    saveSuccess.value = 'Settings saved. Changes are live on the website.'
    toastSuccess('Settings saved', 'Changes are live on the website.')
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Settings could not be saved. Please try again.')
    toastError('Settings could not be saved', saveError.value)
  } finally {
    saving.value = false
  }
}

onMounted(loadSettings)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Settings</h2>
      <p class="mt-1 text-sm text-stone-600">
        Business details, contacts and integrations. Administrators only.
      </p>
    </div>

    <div v-if="pending" class="mt-6 space-y-3">
      <BaseSkeleton variant="heading" width="40%" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
    </div>

    <div
      v-else-if="loadError"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadSettings">Retry</BaseButton>
    </div>

    <template v-else>
      <div
        v-if="saveError"
        class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
        role="alert"
      >
        <p class="text-sm text-danger">{{ saveError }}</p>
      </div>
      <div
        v-if="saveSuccess"
        class="mt-6 rounded-[2px] border border-success/20 bg-success/10 px-4 py-3"
        role="status"
      >
        <p class="text-sm text-success">{{ saveSuccess }}</p>
      </div>

      <form class="mt-6 space-y-6" @submit.prevent="saveSettings">
        <!-- Business -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
          <h3 class="font-display text-xl text-ink-900">Business</h3>
          <div class="mt-4 space-y-4">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Business Name" html-for="settings-business-name" required>
                <BaseInput id="settings-business-name" v-model="businessName" :maxlength="120" :disabled="saving" />
              </FormField>
              <FormField label="Tagline" html-for="settings-tagline" required>
                <BaseInput id="settings-tagline" v-model="tagline" :maxlength="200" :disabled="saving" />
              </FormField>
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Primary Phone" html-for="settings-primary-phone" required>
                <BaseInput id="settings-primary-phone" v-model="primaryPhone" type="tel" inputmode="tel" :maxlength="20" :disabled="saving" />
              </FormField>
              <FormField label="Pincode" html-for="settings-pincode">
                <BaseInput id="settings-pincode" v-model="pincode" :maxlength="20" :disabled="saving" />
              </FormField>
            </div>
            <FormField label="Address" html-for="settings-address">
              <BaseTextarea id="settings-address" v-model="addressLine" :rows="2" :maxlength="300" :disabled="saving" />
            </FormField>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="City" html-for="settings-city">
                <BaseInput id="settings-city" v-model="city" :maxlength="120" :disabled="saving" />
              </FormField>
              <FormField label="State" html-for="settings-state">
                <BaseInput id="settings-state" v-model="state" :maxlength="120" :disabled="saving" />
              </FormField>
            </div>
            <FormField label="Service Area" html-for="settings-service-area">
              <BaseTextarea id="settings-service-area" v-model="serviceArea" :rows="2" :maxlength="500" :disabled="saving" />
            </FormField>
            <FormField label="Map Embed URL" html-for="settings-map-embed">
              <BaseInput id="settings-map-embed" v-model="mapEmbedUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
              <p class="text-xs text-stone-600">Paste the <span class="font-medium">src</span> URL from a Google Maps “DoE Share → Embed a map” link.</p>
            </FormField>
          </div>
        </section>

        <!-- Contacts -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
          <h3 class="font-display text-xl text-ink-900">Contacts</h3>
          <div class="mt-4 space-y-5">
            <div>
              <p class="text-sm font-medium text-ink-800">Phone Numbers</p>
              <div v-for="(entry, index) in phoneNumbers" :key="index" class="mt-2 flex flex-wrap items-end gap-2">
                <div class="min-w-[180px] flex-1">
                  <BaseInput v-model="entry.number" type="tel" inputmode="tel" :maxlength="20" :disabled="saving" :aria-label="`Phone number ${index + 1}`" />
                </div>
                <div class="min-w-[140px] flex-1">
                  <BaseInput v-model="entry.label" :maxlength="60" placeholder="Label" :disabled="saving" :aria-label="`Phone label ${index + 1}`" />
                </div>
                <BaseButton type="button" variant="ghost" size="sm" :disabled="saving" @click="removeNumber(phoneNumbers, index)">
                  Remove
                </BaseButton>
              </div>
              <BaseButton type="button" variant="secondary" size="sm" class="mt-3" :disabled="saving" @click="addNumber(phoneNumbers)">
                Add Phone Number
              </BaseButton>
            </div>

            <div>
              <p class="text-sm font-medium text-ink-800">WhatsApp Numbers</p>
              <div v-for="(entry, index) in whatsappNumbers" :key="index" class="mt-2 flex flex-wrap items-end gap-2">
                <div class="min-w-[180px] flex-1">
                  <BaseInput v-model="entry.number" type="tel" inputmode="tel" :maxlength="20" :disabled="saving" :aria-label="`WhatsApp number ${index + 1}`" />
                </div>
                <div class="min-w-[140px] flex-1">
                  <BaseInput v-model="entry.label" :maxlength="60" placeholder="Label" :disabled="saving" :aria-label="`WhatsApp label ${index + 1}`" />
                </div>
                <BaseButton type="button" variant="ghost" size="sm" :disabled="saving" @click="removeNumber(whatsappNumbers, index)">
                  Remove
                </BaseButton>
              </div>
              <BaseButton type="button" variant="secondary" size="sm" class="mt-3" :disabled="saving" @click="addNumber(whatsappNumbers)">
                Add WhatsApp Number
              </BaseButton>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Public Email" html-for="settings-public-email" required>
                <BaseInput id="settings-public-email" v-model="publicEmail" type="email" inputmode="email" :disabled="saving" />
              </FormField>
              <FormField label="Notification Email (enquiry alerts)" html-for="settings-notification-email" required>
                <BaseInput id="settings-notification-email" v-model="notificationEmail" type="email" inputmode="email" :disabled="saving" />
              </FormField>
            </div>

            <FormField label="Auto-Reply Window (working days)" html-for="settings-auto-reply-days">
              <BaseInput id="settings-auto-reply-days" v-model="enquiryAutoReplyDays" type="number" inputmode="numeric" :disabled="saving" />
              <p class="text-xs text-stone-600">Quoted in the customer acknowledgement email after an enquiry.</p>
            </FormField>
          </div>
        </section>

        <!-- Socials + WhatsApp message -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
          <h3 class="font-display text-xl text-ink-900">Socials & WhatsApp</h3>
          <div class="mt-4 space-y-4">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Instagram URL" html-for="settings-instagram">
                <BaseInput id="settings-instagram" v-model="instagramUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
              </FormField>
              <FormField label="Facebook URL" html-for="settings-facebook">
                <BaseInput id="settings-facebook" v-model="facebookUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
              </FormField>
              <FormField label="YouTube URL" html-for="settings-youtube">
                <BaseInput id="settings-youtube" v-model="youtubeUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
              </FormField>
            </div>
            <FormField label="WhatsApp Default Message" html-for="settings-whatsapp-message">
              <BaseTextarea id="settings-whatsapp-message" v-model="whatsappDefaultMessage" :rows="2" :maxlength="500" :disabled="saving" />
            </FormField>
          </div>
        </section>

        <!-- Integrations -->
        <section class="rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
          <h3 class="font-display text-xl text-ink-900">Integrations</h3>
          <p class="mt-1 text-sm text-stone-600">
            Leave empty to keep analytics inactive. Values here take priority over environment fallbacks.
            Turnstile keys are environment-only and cannot be edited here.
          </p>
          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="GA4 Measurement ID" html-for="settings-ga">
              <BaseInput id="settings-ga" v-model="gaMeasurementId" placeholder="G-XXXXXXXXXX" :maxlength="32" :disabled="saving" />
            </FormField>
            <FormField label="Google Search Console Verification" html-for="settings-gsc">
              <BaseInput id="settings-gsc" v-model="gscVerification" :maxlength="200" :disabled="saving" />
            </FormField>
          </div>
        </section>

        <div class="flex flex-wrap items-center gap-3">
          <BaseButton type="submit" :loading="saving" :disabled="saving">
            Save Settings
          </BaseButton>
        </div>
      </form>
    </template>
  </div>
</template>
