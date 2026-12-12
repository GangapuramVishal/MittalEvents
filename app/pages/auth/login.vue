<script setup lang="ts">
import { ref } from 'vue'
import { loginSchema } from '#shared/schemas/auth'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({ layout: 'auth' })

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

const client = useSupabaseClient()
const user = useSupabaseUser()

onMounted(() => {
  // Already signed in → straight to the panel.
  if (user.value) {
    void navigateTo('/admin')
  }
})

async function onSubmit() {
  error.value = null

  const parsed = loginSchema.safeParse({ email: email.value, password: password.value })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Please check the form and try again.'
    return
  }

  loading.value = true
  try {
    const { error: signInError } = await client.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    })
    if (signInError) {
      error.value = 'Invalid email or password.'
      return
    }
    await navigateTo('/admin')
  } catch {
    error.value = 'Something went wrong. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full overflow-hidden rounded-[2px] border border-ivory-200 bg-white">
    <div class="h-[3px] bg-gold-gradient" aria-hidden="true" />
    <div class="p-8">
      <!-- Logo: transparent gold mark + MITTAL EVENTS wordmark -->
      <div class="flex items-center gap-3">
        <NuxtImg src="/logo-mark.png" width="80" height="80" alt="" aria-hidden="true" class="h-20 w-20 shrink-0" />
        <span class="font-display text-2xl font-medium leading-none text-ink-900">MITTAL</span>
        <span class="flex flex-col items-start gap-[3px]">
          <span class="font-sans text-[0.65rem] font-medium uppercase leading-none tracking-[0.3em] text-gold-800">Events</span>
          <span class="h-px w-3 bg-gold-500" aria-hidden="true" />
        </span>
      </div>

      <div class="mt-8">
        <EyebrowLabel>Admin Panel</EyebrowLabel>
        <h1 class="mt-2 font-display text-3xl font-medium text-ink-900">Welcome back</h1>
        <p class="mt-2 text-sm leading-relaxed text-stone-600">
          Sign in to manage enquiries, portfolio and site content.
        </p>
      </div>

      <div
        v-if="error"
        role="alert"
        class="mt-6 rounded-[2px] border border-danger px-3 py-2.5 text-sm text-danger"
      >
        {{ error }}
      </div>

      <form class="mt-6 flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
        <FormField label="Email" html-for="admin-email" required>
          <BaseInput
            id="admin-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            placeholder="you@mittalevents.in"
            :disabled="loading"
          />
        </FormField>
        <FormField label="Password" html-for="admin-password" required>
          <BaseInput
            id="admin-password"
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            :disabled="loading"
          />
        </FormField>
        <BaseButton
          type="submit"
          variant="primary"
          class="w-full"
          :loading="loading"
          :disabled="loading"
        >
          Sign in
        </BaseButton>
      </form>

      <p class="mt-6 text-xs leading-relaxed text-stone-600">
        Authorised staff only. Admin accounts are created by an administrator — there is no public sign-up.
      </p>
    </div>
  </div>
</template>
