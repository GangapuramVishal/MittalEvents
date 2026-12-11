<script setup lang="ts">
import { computed } from 'vue'
import type { ToastVariant } from '~/composables/useToast'

interface Props {
  variant?: ToastVariant
  title: string
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'info',
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

// Colours only from steering §7 tokens. Info uses ink-900 — there is
// no blue token in the design system (REQ-021).
const variantClasses = computed(() => {
  switch (props.variant) {
    case 'success':
      return 'bg-success'
    case 'error':
      return 'bg-danger'
    case 'info':
    default:
      return 'bg-ink-900'
  }
})

const role = computed(() => (props.variant === 'error' ? 'alert' : 'status'))
</script>

<template>
  <div
    class="flex w-[320px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-[2px] px-4 py-3 shadow-lg"
    :class="variantClasses"
    :role="role"
  >
    <div class="min-w-0 flex-1">
      <p class="truncate font-sans text-sm font-medium text-white">{{ props.title }}</p>
      <p v-if="props.description" class="mt-0.5 break-words font-sans text-sm text-white/80">
        {{ props.description }}
      </p>
    </div>
    <button
      type="button"
      class="ml-2 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] p-1.5 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-1"
      aria-label="Dismiss notification"
      @click="emit('close')"
    >
      <svg
        class="h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          class="stroke-current stroke-2"
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  </div>
</template>
