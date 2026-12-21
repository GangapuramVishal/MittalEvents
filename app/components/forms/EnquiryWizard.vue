<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { Check } from '@lucide/vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import ChoiceChips from '~/components/ui/ChoiceChips.vue'
import FormField from '~/components/ui/FormField.vue'
import FieldError from '~/components/ui/FieldError.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import { BUDGET_RANGES } from '#shared/constants/enquiry'
import {
  nameSchema,
  phoneSchema,
  emailSchema,
  cityVenueSchema,
  messageSchema,
  guestCountSchema,
  normalizeIndianPhone,
} from '#shared/schemas/enquiry'

interface Props {
  kind?: 'EVENT' | 'GENERAL'
  /**
   * Full-page mode (e.g. /enquire): light stepper on the page backdrop.
   * The host page supplies the h1 and the top clearance for the fixed
   * site header, so the wizard starts flush under it.
   */
  standalone?: boolean
  /** Controlled by the parent, which resets it in a finally block. */
  submitting?: boolean
  /** Server-side submission error from the parent, shown above the buttons. */
  externalError?: string | null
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
  standalone: false,
  submitting: false,
  externalError: null,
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

const budgetOptions = Object.values(BUDGET_RANGES).map((value) => ({
  value,
  label: value,
}))

// --- Wizard state ---
const step = ref(1)
// Set when the user tries to advance/submit with invalid data; field errors
// are shown only after an attempt and clear live as the field is fixed.
const attempted = ref(false)

// --- Form state ---
const form = reactive({
  service: null as string | null,
  eventDate: '',
  cityVenue: '',
  guestCount: '',
  budgetRange: null as string | null,
  message: '',
  name: '',
  phone: '',
  email: '',
  consent: false,
  honeypot: '',
})

const today = new Date().toISOString().split('T')[0] ?? ''

// --- Per-field validation (same shared schemas the API enforces) ---
const cityVenueError = computed(() => {
  const r = cityVenueSchema.safeParse(form.cityVenue)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const eventDateError = computed(() => {
  if (!form.eventDate) return null
  return form.eventDate < today ? 'Event date cannot be in the past.' : null
})

const guestCountError = computed(() => {
  if (form.guestCount.trim() === '') return null
  const r = guestCountSchema.safeParse(form.guestCount)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const messageError = computed(() => {
  const r = messageSchema.safeParse(form.message)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const nameError = computed(() => {
  const r = nameSchema.safeParse(form.name)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const phoneError = computed(() => {
  const r = phoneSchema.safeParse(form.phone)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const emailError = computed(() => {
  if (form.email.trim() === '') return null
  const r = emailSchema.safeParse(form.email)
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value')
})

const isStep1Valid = computed(() => cityVenueError.value === null && eventDateError.value === null)
const isStep2Valid = computed(() => messageError.value === null && guestCountError.value === null)
const isStep3Valid = computed(() =>
  nameError.value === null
  && phoneError.value === null
  && emailError.value === null
  && form.consent,
)

const currentStepValid = computed(() => {
  if (step.value === 1) return isStep1Valid.value
  if (step.value === 2) return isStep2Valid.value
  return isStep3Valid.value
})

function previousStep() {
  if (step.value > 1) {
    step.value -= 1
    attempted.value = false
  }
}

function nextStep() {
  if (!currentStepValid.value) {
    attempted.value = true
    return
  }
  attempted.value = false
  if (step.value < 3) step.value += 1
}

function handleSubmit() {
  if (!isStep3Valid.value) {
    attempted.value = true
    return
  }

  const serviceOpt = services.value.find((s) => s.value === form.service)
  const payload: EnquiryFormData = {
    kind: props.kind,
    service: form.service,
    serviceLabel: serviceOpt?.label ?? null,
    eventDate: form.eventDate || null,
    cityVenue: form.cityVenue.trim() || null,
    guestCount: form.guestCount.trim() || null,
    budgetRange: form.budgetRange,
    message: form.message.trim() || null,
    name: form.name.trim(),
    // Normalised to +91XXXXXXXXXX; validated above so this cannot be null.
    phone: normalizeIndianPhone(form.phone) ?? form.phone.trim(),
    email: form.email.trim() || null,
    consent: form.consent,
    honeypot: form.honeypot,
  }

  emit('submit', payload)
}

const stepLabel = computed(() => {
  if (step.value === 1) return 'Occasion'
  if (step.value === 2) return 'Details'
  return 'Contact'
})

const stepNames = ['Occasion', 'Details', 'Contact']

// Step navigation row: column-reverse keeps "Next"/"Submit" above "Back"
// on a 375px screen while the DOM order stays Back → Next for keyboard
// and screen-reader users.
const navRowClass =
  'mt-8 flex flex-col-reverse gap-3 border-t border-ivory-200 pt-6 '
  + 'sm:flex-row sm:items-center sm:justify-between sm:gap-4'
</script>

<template>
  <!-- Progress indicator. Shares the form's max-w-2xl so the three step
       markers line up with the card edges below instead of spanning the
       full 1240px container. -->
  <section
    :class="props.standalone ? 'pb-8 md:pb-10' : 'bg-ink-950 border-b border-white/10 py-8 md:py-12 mb-8 md:mb-12'"
  >
    <div class="container mx-auto max-w-2xl px-5 md:px-8">
      <nav aria-label="Enquiry progress">
        <ol class="relative flex">
          <!-- Track between the centres of step 1 and step 3. top-[17px] is
               the vertical centre of the 36px markers (no transform, so
               reduced-motion cannot shift it). -->
          <div
            aria-hidden="true"
            class="absolute left-[16.666%] right-[16.666%] top-[17px] h-px"
            :class="props.standalone ? 'bg-ink-900/12' : 'bg-white/10'"
          >
            <div
              class="h-full bg-gold-gradient transition-all duration-500"
              :style="{ width: `${(step - 1) * 50}%` }"
            />
          </div>
          <li
            v-for="(label, index) in stepNames"
            :key="label"
            class="relative z-10 flex flex-1 flex-col items-center gap-2.5"
          >
            <span
              class="flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium font-sans transition-colors duration-300"
              :aria-current="step === index + 1 ? 'step' : undefined"
              :class="{
                'bg-gold-gradient text-ink-900 border-gold-300': step > index + 1 || step === index + 1,
                'bg-ink-950 text-stone-400 border-white/15': step < index + 1 && !props.standalone,
                'bg-white text-stone-500 border-ivory-200': step < index + 1 && props.standalone,
              }"
            >
              <Check v-if="step > index + 1" class="h-4 w-4" aria-hidden="true" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span
              class="text-center font-sans text-[11px] leading-none uppercase md:text-xs"
              style="letter-spacing: 0.14em"
              :class="{
                'text-gold-300 font-medium': step >= index + 1 && !props.standalone,
                'text-gold-800 font-medium': step >= index + 1 && props.standalone,
                'text-stone-400': step < index + 1 && !props.standalone,
                'text-stone-500': step < index + 1 && props.standalone,
              }"
            >
              {{ label }}
            </span>
          </li>
        </ol>
      </nav>
      <p
        class="mt-6 text-center font-sans text-sm"
        :class="props.standalone ? 'text-stone-600' : 'text-stone-400'"
        aria-live="polite"
      >
        {{ stepLabel }} • Step {{ step }} of 3
      </p>
    </div>
  </section>

  <!-- div, not main: pages already provide the main landmark (REQ-022). -->
  <div class="container mx-auto max-w-2xl px-5 pb-16 md:px-8 md:pb-24">
    <!-- One card holds whichever step is active, so the surface, hairline
         and padding never shift between steps. -->
    <div class="rounded-[2px] border border-ivory-200 bg-white p-6 md:p-10">
      <!-- Step 1: Occasion -->
      <section v-if="step === 1">
        <h2 class="font-display text-2xl md:text-3xl text-ink-900">Occasion</h2>
        <p class="mt-2 text-sm text-stone-600">Tell us what you are celebrating.</p>
        <GoldRule class="my-6" />

        <template v-if="props.kind === 'EVENT'">
          <FormField label="Service type">
            <ChoiceChips
              v-model="form.service"
              :options="services"
              :show-not-sure-yet="true"
              :disabled="props.submitting"
            />
          </FormField>
        </template>

        <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FormField label="Event date" html-for="eventDate">
            <BaseInput
              id="eventDate"
              type="date"
              v-model="form.eventDate"
              :min="today"
              :disabled="props.submitting"
              :error="attempted && eventDateError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && eventDateError" :message="eventDateError" />
          </FormField>

          <FormField label="City / venue" required html-for="cityVenue">
            <BaseInput
              id="cityVenue"
              v-model="form.cityVenue"
              placeholder="e.g. Hyderabad, Banquet Hall"
              :maxlength="200"
              :disabled="props.submitting"
              :error="attempted && cityVenueError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && cityVenueError" :message="cityVenueError" />
          </FormField>
        </div>

        <!-- Nav row: stacked and full-width under 640px (primary on top),
             inline on tablet and up. -->
        <div :class="navRowClass">
          <BaseButton
            variant="primary"
            class="w-full sm:w-auto"
            @click="nextStep"
            :loading="props.submitting"
            :disabled="props.submitting"
          >
            Next <span aria-hidden="true">→</span>
          </BaseButton>
        </div>
      </section>

      <!-- Step 2: Details -->
      <section v-else-if="step === 2">
        <h2 class="font-display text-2xl md:text-3xl text-ink-900">Details</h2>
        <p class="mt-2 text-sm text-stone-600">Help us understand your needs.</p>
        <GoldRule class="my-6" />

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FormField label="Guest count" html-for="guestCount">
            <BaseInput
              id="guestCount"
              type="number"
              v-model="form.guestCount"
              placeholder="e.g. 150"
              inputmode="numeric"
              min="1"
              :disabled="props.submitting"
              :error="attempted && guestCountError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && guestCountError" :message="guestCountError" />
          </FormField>

          <FormField label="Budget range">
            <ChoiceChips
              v-model="form.budgetRange"
              :options="budgetOptions"
              :disabled="props.submitting"
            />
          </FormField>
        </div>

        <div class="mt-6">
          <FormField label="Message" required html-for="message">
            <BaseTextarea
              id="message"
              v-model="form.message"
              placeholder="Tell us about your event — theme, preferences, anything special."
              :maxlength="800"
              :disabled="props.submitting"
              :error="attempted && messageError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && messageError" :message="messageError" />
          </FormField>
        </div>

        <div :class="navRowClass">
          <BaseButton
            variant="secondary"
            class="w-full sm:w-auto"
            @click="previousStep"
            :disabled="props.submitting"
          >
            <span aria-hidden="true">←</span> Back
          </BaseButton>
          <BaseButton
            variant="primary"
            class="w-full sm:w-auto"
            @click="nextStep"
            :loading="props.submitting"
            :disabled="props.submitting"
          >
            Next <span aria-hidden="true">→</span>
          </BaseButton>
        </div>
      </section>

      <!-- Step 3: Contact -->
      <section v-else>
        <h2 class="font-display text-2xl md:text-3xl text-ink-900">Contact</h2>
        <p class="mt-2 text-sm text-stone-600">How can we reach you?</p>
        <GoldRule class="my-6" />

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FormField label="Full name" required html-for="name">
            <BaseInput
              id="name"
              v-model="form.name"
              placeholder="e.g. Priya Sharma"
              autocomplete="name"
              :maxlength="60"
              :disabled="props.submitting"
              :error="attempted && nameError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && nameError" :message="nameError" />
          </FormField>

          <FormField label="Phone" required html-for="phone">
            <BaseInput
              id="phone"
              type="tel"
              v-model="form.phone"
              placeholder="+91 98765 43210"
              autocomplete="tel"
              inputmode="tel"
              :maxlength="20"
              :disabled="props.submitting"
              :error="attempted && phoneError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && phoneError" :message="phoneError" />
          </FormField>
        </div>

        <div class="mt-6">
          <FormField label="Email" html-for="email">
            <BaseInput
              id="email"
              type="email"
              v-model="form.email"
              placeholder="you@example.com"
              autocomplete="email"
              inputmode="email"
              :maxlength="254"
              :disabled="props.submitting"
              :error="attempted && emailError !== null"
              class="w-full"
            />
            <FieldError v-if="attempted && emailError" :message="emailError" />
          </FormField>
        </div>

        <div class="mt-6 border-t border-ivory-200 pt-6">
          <BaseCheckbox
            v-model="form.consent"
            id="consent"
            label="I agree to be contacted on WhatsApp or phone regarding my enquiry."
            required
            :error="attempted && !form.consent"
          />
          <FieldError
            v-if="attempted && !form.consent"
            message="Please agree to be contacted about your enquiry."
          />
        </div>

        <div class="hidden" aria-hidden="true">
          <input
            type="text"
            name="honeypot"
            tabindex="-1"
            autocomplete="off"
            v-model="form.honeypot"
            class="hidden"
          />
        </div>

        <p
          v-if="props.externalError"
          class="mt-6 rounded-[2px] border border-danger/30 bg-danger/5 px-4 py-3 font-sans text-sm text-danger"
          role="alert"
        >
          {{ props.externalError }}
        </p>

        <div :class="navRowClass">
          <BaseButton
            variant="secondary"
            class="w-full sm:w-auto"
            @click="previousStep"
            :disabled="props.submitting"
          >
            <span aria-hidden="true">←</span> Back
          </BaseButton>
          <BaseButton
            variant="primary"
            class="w-full sm:w-auto"
            @click="handleSubmit"
            :loading="props.submitting"
            :disabled="props.submitting"
          >
            {{ props.submitting ? 'Submitting…' : 'Submit Enquiry' }}
          </BaseButton>
        </div>
      </section>
    </div>
  </div>
</template>
