<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import ChoiceChips from '~/components/ui/ChoiceChips.vue'
import FormField from '~/components/ui/FormField.vue'
import FieldError from '~/components/ui/FieldError.vue'

interface Props {
  kind?: 'EVENT' | 'GENERAL'
}

export interface EnquiryFormData {
  kind: 'EVENT' | 'GENERAL'
  service: string | null
  serviceLabel: string | null
  eventDate: string | null
  cityVenue: string | null
  guestCount: string | null
  budgetRange: string | null
  message: string | null
  name: string | null
  phone: string | null
  email: string | null
  consent: boolean
  honeypot?: string
}

const props = withDefaults(defineProps<Props>(), {
  kind: 'EVENT',
})

const emit = defineEmits<{
  (e: 'submit', payload: EnquiryFormData): void
}>()

const services = ref([
  { value: 'weddings-engagements', label: 'Weddings & Engagements' },
  { value: 'haldi-mehendi-sangeet', label: 'Haldi, Mehendi & Sangeet' },
  { value: 'saree-functions', label: 'Saree Functions' },
  { value: 'birthday-celebrations', label: 'Birthday Celebrations' },
  { value: 'housewarming', label: 'Housewarming' },
  { value: 'corporate-events', label: 'Corporate Events' },
  { value: 'movie-promotions', label: 'Movie Promotions' },
  { value: 'private-parties', label: 'Private Parties' },
  { value: 'festival-celebrations', label: 'Festival Celebrations' },
])

// --- Wizard state ---
const step = ref(1)
const submitting = ref(false)

// --- Form state ---
const form = reactive({
  service: null as string | null,
  eventDate: '',
  cityVenue: '',
  guestCount: '',
  budgetRange: '',
  message: '',
  name: '',
  phone: '',
  email: '',
  consent: false,
  honeypot: '',
})

// --- Step-level error flags (cleared on next attempt) ---
const errors = reactive({
  step1: null as string | null,
  step2: null as string | null,
  step3: null as string | null,
})

const isStep1Valid = computed(() => {
  return form.cityVenue.trim().length > 0
})

const isStep2Valid = computed(() => {
  return form.message.trim().length > 0
})

const isStep3Valid = computed(() => {
  if (form.name.trim().length === 0) return false
  if (form.phone.trim().length === 0) return false
  if (!form.consent) return false
  return true
})

const currentStepValid = computed(() => {
  if (step.value === 1) return isStep1Valid.value
  if (step.value === 2) return isStep2Valid.value
  if (step.value === 3) return isStep3Valid.value
  return false
})

function previousStep() {
  if (step.value > 1) step.value -= 1
}

function nextStep() {
  if (!currentStepValid.value) {
    if (step.value === 1) errors.step1 = 'Please fill in the city/venue field.'
    if (step.value === 2) errors.step2 = 'Please write a message describing your event.'
    if (step.value === 3) errors.step3 = 'Please fill in all required fields and give consent.'
    return
  }
  if (step.value < 3) step.value += 1
}

const today = new Date().toISOString().split('T')[0] ?? ''

async function handleSubmit() {
  if (!isStep3Valid.value) {
    errors.step3 = 'Please fill in all required fields and give consent.'
    return
  }
  submitting.value = true

  const serviceOpt = services.value.find((s) => s.value === form.service)
  const payload: EnquiryFormData = {
    kind: props.kind,
    service: form.service,
    serviceLabel: serviceOpt?.label ?? null,
    eventDate: form.eventDate || null,
    cityVenue: form.cityVenue.trim() || null,
    guestCount: form.guestCount.trim() || null,
    budgetRange: form.budgetRange.trim() || null,
    message: form.message.trim() || null,
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || null,
    consent: form.consent,
    honeypot: form.honeypot,
  }

  emit('submit', payload)
}

const stepLabel = computed(() => {
  if (step.value === 1) return 'Occasion'
  if (step.value === 2) return 'Details'
  if (step.value === 3) return 'Contact'
  return ''
})
</script>

<template>
  <!-- Progress indicator -->
  <section class="bg-ink-950 py-8 md:py-12 border-b border-white/10 mb-8 md:mb-12">
    <div class="container mx-auto px-5 md:px-8">
      <div class="relative h-6 md:h-8 mb-6 md:mb-8 flex items-center">
        <div
          v-for="(label, index) in ['Occasion', 'Details', 'Contact']"
          :key="index"
          class="flex flex-col items-center relative z-10 w-1/3"
        >
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center mb-2 text-sm font-medium font-sans transition-all duration-300"
            :class="{
              'bg-gold-500 text-ink-900 border border-gold-500': step >= index + 1,
              'bg-white text-ink-900 border border-white/10': step === index + 1,
              'bg-transparent text-stone-400 border border-white/10': step < index + 1,
            }"
          >
            {{ index + 1 }}
          </div>
          <span
            class="text-xs font-sans text-center leading-none"
            :class="{
              'text-gold-700 font-medium': step >= index + 1,
              'text-stone-400': step < index + 1,
            }"

          >
            {{ label }}
          </span>
        </div>
        <div v-for="i in [0, 1]" :key="i" class="absolute top-3 h-px w-1/3 z-0">
          <div
            class="w-full h-full"
            :class="{
              'bg-gold-500': step > i + 1,
              'bg-white/10': step === i + 1,
            }"
          />
        </div>
      </div>
      <p class="text-stone-400 text-sm font-sans">
        {{ stepLabel }} • Step {{ step }} of 3
      </p>
    </div>
  </section>

  <main class="container mx-auto px-5 md:px-8 py-12 md:py-20 max-w-2xl">
    <!-- Step 1: Occasion -->
    <section v-if="step === 1" class="mb-12">
      <h2 class="font-display text-2xl md:text-3xl text-ink-900 mb-2">Occasion</h2>
      <p class="text-stone-600 text-sm mb-8">Tell us what you are celebrating.</p>

      <template v-if="props.kind === 'EVENT'">
        <FormField label="Service type">
          <ChoiceChips
            v-model="form.service"
            :options="services"
            :show-not-sure-yet="true"
            :error="step === 1 && !!errors.step1"
          />
          <FieldError v-if="errors.step1" :message="errors.step1" />
        </FormField>
      </template>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <FormField label="Event date">
          <BaseInput
            type="date"
            v-model="form.eventDate"
            :min="today"
            :disabled="submitting"
            class="w-full"
          />
          <FieldError
            v-if="form.eventDate && new Date(form.eventDate) < new Date(today)"
            message="Event date cannot be in the past."
          />
        </FormField>

        <FormField label="City / venue" required>
          <BaseInput
            v-model="form.cityVenue"
            placeholder="e.g. Hyderabad, Banquet Hall"
            :disabled="submitting"
            :error="step === 1 && !!errors.step1"
            class="w-full"
          />
          <FieldError v-if="errors.step1" :message="errors.step1" />
        </FormField>
      </div>

      <div class="mt-8 flex justify-end">
        <BaseButton
          variant="primary"
          @click="nextStep"
          :loading="submitting"
          :disabled="submitting"
        >
          Next <span>→</span>
        </BaseButton>
      </div>
    </section>

    <!-- Step 2: Details -->
    <section v-else-if="step === 2" class="mb-12">
      <h2 class="font-display text-2xl md:text-3xl text-ink-900 mb-2">Details</h2>
      <p class="text-stone-600 text-sm mb-8">Help us understand your needs.</p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <FormField label="Guest count">
          <BaseInput
            type="number"
            v-model="form.guestCount"
            placeholder="e.g. 150"
            :disabled="submitting"
            class="w-full"
          />
        </FormField>

        <FormField label="Budget range">
          <BaseInput
            v-model="form.budgetRange"
            placeholder="e.g. ₹2–5 lakh"
            :disabled="submitting"
            class="w-full"
          />
        </FormField>
      </div>

      <FormField label="Message" required rows="6">
        <BaseTextarea
          v-model="form.message"
          placeholder="Tell us about your event — theme, preferences, anything special."
          :disabled="submitting"
          :error="step === 2 && !!errors.step2"
          class="w-full"
        />
        <FieldError v-if="errors.step2" :message="errors.step2" />
      </FormField>

      <div class="mt-8 flex items-center gap-4 justify-between">
        <BaseButton variant="secondary" @click="previousStep" :disabled="submitting">
          ← Back
        </BaseButton>
        <BaseButton
          variant="primary"
          @click="nextStep"
          :loading="submitting"
          :disabled="submitting"
        >
          Next <span>→</span>
        </BaseButton>
      </div>
    </section>

    <!-- Step 3: Contact -->
    <section v-else class="mb-12">
      <h2 class="font-display text-2xl md:text-3xl text-ink-900 mb-2">Contact</h2>
      <p class="text-stone-600 text-sm mb-8">How can we reach you?</p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <FormField label="Full name" required>
          <BaseInput
            v-model="form.name"
            placeholder="e.g. Priya Sharma"
            :disabled="submitting"
            :error="step === 3 && !!errors.step3"
            class="w-full"
          />
        </FormField>

        <FormField label="Phone" required>
          <BaseInput
            type="tel"
            v-model="form.phone"
            placeholder="+91 90000 00000"
            :disabled="submitting"
            :error="step === 3 && !!errors.step3"
            class="w-full"
          />
        </FormField>
      </div>

      <FormField label="Email" autocomplete="email">
        <BaseInput
          type="email"
          v-model="form.email"
          placeholder="you@example.com"
          :disabled="submitting"
          :error="step === 3 && !!errors.step3"
          class="w-full"
        />
      </FormField>

      <div class="mb-8">
        <BaseCheckbox
          v-model="form.consent"
          id="consent"
          label="I agree to be contacted on WhatsApp or phone regarding my enquiry."
          required
          :error="step === 3 && !!errors.step3"
        />
        <FieldError v-if="errors.step3" :message="errors.step3" />
      </div>

      <div class="mb-8 hidden">
        <input
          type="hidden"
          name="honeypot"
          v-model="form.honeypot"
          class="hidden"
        />
      </div>

      <div class="flex items-center justify-between gap-4">
        <BaseButton variant="secondary" @click="previousStep" :disabled="submitting">
          ← Back
        </BaseButton>
        <BaseButton variant="primary" @click="handleSubmit" :loading="submitting" :disabled="submitting">
          {{ submitting ? 'Submitting…' : 'Submit Enquiry' }}
        </BaseButton>
      </div>
    </section>
  </main>
</template>