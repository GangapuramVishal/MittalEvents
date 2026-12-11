<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error.statusCode === 404)

const heading = computed(() =>
  is404.value ? 'Page not found' : 'Something went wrong',
)

const message = computed(() =>
  is404.value
    ? 'The page you are looking for does not exist or may have moved.'
    : 'We could not load this page. Please try again in a moment.',
)

useSeoMeta({
  title: computed(() =>
    is404.value
      ? 'Page not found | Mittal Events'
      : 'Something went wrong | Mittal Events',
  ),
})

function goHome(): void {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-ivory-50 font-sans">
    <!-- Transparent gold mark + typographic MITTAL EVENTS wordmark -->
    <header class="border-b border-ivory-200 bg-ink-950">
      <div class="container mx-auto flex items-center justify-between px-5 py-4 md:px-8">
        <NuxtLink to="/" class="inline-flex min-h-[44px] items-center leading-none rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" aria-label="MITTAL EVENTS, home" @click.prevent="goHome">
          <span class="flex items-center gap-3">
            <NuxtImg src="/logo-mark.png" width="48" height="48" alt="" aria-hidden="true" class="h-12 w-12 shrink-0" />
            <span class="h-px w-6 bg-gold-gradient" aria-hidden="true" />
            <span class="font-display text-xl font-medium tracking-[0.08em] text-ivory-100">MITTAL</span>
            <span class="font-sans text-xs font-medium tracking-[0.24em] text-gold-300">EVENTS</span>
            <span class="h-px w-6 bg-gold-gradient" aria-hidden="true" />
          </span>
        </NuxtLink>
      </div>
    </header>

    <main class="container mx-auto flex flex-1 items-center justify-center px-5 py-24 md:px-8 md:py-32">
      <div class="max-w-xl text-center">
        <NuxtImg src="/logo-mark.png" width="120" height="120" alt="" aria-hidden="true" class="mx-auto h-[120px] w-[120px]" />
        <p class="mt-8 font-sans text-xs font-medium tracking-[0.24em] text-gold-800 uppercase">
          {{ props.error.statusCode ?? 500 }}
        </p>
        <h1 class="mt-4 font-display text-4xl font-medium text-ink-900 md:text-5xl">
          {{ heading }}
        </h1>
        <p class="mt-6 text-lg leading-relaxed text-stone-600">
          {{ message }}
        </p>
        <div class="mt-10">
          <BaseButton variant="primary" size="lg" @click="goHome">
            Go Home
          </BaseButton>
        </div>
      </div>
    </main>

    <footer class="border-t border-ivory-200 py-6">
      <p class="text-center font-sans text-sm text-stone-600">
        Mittal Events — Every Occasion Deserves Extraordinary
      </p>
    </footer>
  </div>
</template>
