<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

interface Props {
  modelValue?: boolean
  title?: string
  okText?: string
  cancelText?: string
  loading?: boolean
  disabledOk?: boolean
  disabledCancel?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const isActive = computed(() => props.modelValue ?? false)
const panel = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

function onOverlayClick() {
  emit('update:modelValue', false)
}

function onOk() {
  props.okText && emit('update:modelValue', false)
}

function onCancel() {
  emit('update:modelValue', false)
}

function focusables(): HTMLElement[] {
  if (!panel.value) return []
  return Array.from(
    panel.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null || el === document.activeElement)
}

function onKeydown(event: KeyboardEvent) {
  if (!isActive.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    onCancel()
    return
  }
  if (event.key !== 'Tab') return
  const items = focusables()
  if (!items.length) return
  const first = items[0] as HTMLElement
  const last = items[items.length - 1] as HTMLElement
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(isActive, async (active) => {
  if (active) {
    previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    ;(focusables()[0] ?? panel.value)?.focus()
  } else {
    document.removeEventListener('keydown', onKeydown)
    previouslyFocused?.focus()
    previouslyFocused = null
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div
    v-if="isActive"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="props.title || 'Dialog'"
  >
    <!-- Overlay -->
    <div
      class="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
      aria-hidden="true"
      @click="onOverlayClick"
    ></div>

    <!-- Modal content -->
    <div
      ref="panel"
      tabindex="-1"
      class="relative w-full max-w-md rounded-[2px] bg-white shadow-lg focus:outline-none"
    >
      <div class="p-6">
        <div v-if="props.title" class="flex items-center justify-between mb-4 gap-3">
          <h3 class="font-display text-xl text-ink-900">{{ props.title }}</h3>
          <button
            type="button"
            @click="onCancel"
            class="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-stone-600 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            aria-label="Close modal"
          >
            <svg
              class="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                class="stroke-current stroke-2"
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        <div v-if="props.loading" class="mt-4 text-center" aria-busy="true">
          <svg
            class="mx-auto animate-spin h-6 w-6 opacity-50"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>

        <div v-else class="mt-6">
          <slot />
          <div class="flex flex-wrap justify-end gap-3 mt-6">
            <button
              type="button"
              @click="onCancel"
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-ivory-200 px-4 py-2 text-sm font-medium text-ink-800 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2 disabled:opacity-50"
              :disabled="props.disabledCancel"
            >
              {{ props.cancelText || 'Cancel' }}
            </button>
            <button
              type="button"
              @click="onOk"
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] bg-gold-gradient px-4 py-2 text-sm font-medium text-ink-900 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2 disabled:opacity-50"
              :disabled="props.disabledOk"
            >
              {{ props.okText || 'OK' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
