<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'

interface Props {
  variant?: 'success' | 'error' | 'info'
  title?: string
  description?: string
  autoDismiss?: boolean
  duration?: number
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'info',
  autoDismiss: true,
  duration: 4000,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const isActive = computed(() => {
  return props.title || props.description
})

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

let timer: ReturnType<typeof setTimeout> | null = null

watch(
  isActive,
  (active) => {
    if (active) {
      if (props.autoDismiss) {
        timer = setTimeout(() => emit('close'), props.duration)
      }
    } else {
      if (timer) clearTimeout(timer)
    }
  },
  { immediate: true },
)
</script>

<template>
  <Transition name="toast">
    <div
      v-if="isActive"
      class="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-[2px] px-4 py-3 shadow-lg transform transition-all duration-500"
      :class="variantClasses"
      role="alert"
    >
      <span v-if="props.title" class="font-medium font-snap text-white">{{ props.title }}</span>
      <span v-if="props.description" class="ml-2 text-sm text-white/80">{{ props.description }}</span>
      <button
        v-if="props.autoDismiss"
        @click="emit('close')"
        class="ml-3 rounded-[2px] p-1.5 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-1"
        aria-label="Dismiss toast"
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
          ></path>
        </svg>
      </button>
    </div>
  </Transition>
</template>

<style>
.toast.s-enter-from.transform {
  opacity: 0;
  transform: translateY(10px);
}
.toast.s-enter-to.transform {
  opacity: 1;
  transform: translateY(0);
}
.toast.s-leave-from.transform {
  opacity: 1;
  transform: translateY(0);
}
.toast.s-leave-to.transform {
  opacity: 0;
  transform: translateY(10px);
}
</style>