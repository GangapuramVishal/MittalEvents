<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

interface Props {
  modelValue?: boolean
  image?: string
  alt?: string
  caption?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const isActive = computed(() => props.modelValue ?? false)
const closeButton = ref<HTMLButtonElement | null>(null)
let previouslyFocused: HTMLElement | null = null

function close() {
  emit('update:modelValue', false)
}

function onKeydown(event: KeyboardEvent) {
  if (!isActive.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'Tab') {
    // Only the close button is interactive: keep focus on it (trap).
    event.preventDefault()
    closeButton.value?.focus()
  }
}

watch(isActive, async (active) => {
  if (active) {
    previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    closeButton.value?.focus()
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
    :aria-label="props.caption || props.alt || 'Image viewer'"
  >
    <!-- Overlay -->
    <div
      class="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
      aria-hidden="true"
      @click="close"
    ></div>

    <!-- Lightbox content -->
    <div class="relative w-full max-w-2xl">
      <button
        ref="closeButton"
        type="button"
        @click="close"
        class="absolute -top-2 right-0 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] bg-ink-950/80 text-ivory-100 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        aria-label="Close lightbox"
      >
        <svg
          class="h-6 w-6"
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

      <NuxtImg
        :src="props.image"
        :alt="props.alt || ''"
        format="webp"
        width="1600"
        height="1200"
        class="max-h-[85vh] w-full rounded-[2px] object-contain"
      />
      <div v-if="props.caption" class="mt-4 text-center text-sm text-ivory-100">
        {{ props.caption }}
      </div>
    </div>
  </div>
</template>
