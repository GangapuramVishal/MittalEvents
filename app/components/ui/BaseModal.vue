<script setup lang="ts">
import { computed } from 'vue'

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

function onOverlayClick() {
  emit('update:modelValue', false)
}

function onOk() {
  props.okText && emit('update:modelValue', false)
}

function onCancel() {
  emit('update:modelValue', false)
}
</script>

<template>
  <div v-if="isActive" class="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
    <!-- Overlay -->
    <div
      class="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
      @click="onOverlayClick"
    ></div>

    <!-- Modal content -->
    <div
      class="relative bg-white rounded-[2px] max-w-md mx-4 sm:mx-8 transform transition-all duration-300"
    >
      <div class="p-6">
        <div v-if="props.title" class="flex items-center justify-between mb-4">
          <h3 class="font-display text-xl text-ink-900">{{ props.title }}</h3>
          <button
            @click="onCancel"
            class="text-stone-400 hover:text-ink-900"
            aria-label="Close modal"
          >
            <svg
              class="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                class="stroke-ink-900 stroke-2"
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        <div v-if="props.loading" class="mt-4 text-center">
          <svg
            class="mx-auto animate-spin h-6 w-6 opacity-50"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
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
          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              @click="onCancel"
              class="rounded-[2px] border border-ivory-200 px-4 py-2 text-sm font-medium text-ink-800 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              :disabled="props.disabledCancel"
            >
              {{ props.cancelText || 'Cancel' }}
            </button>
            <button
              type="button"
              @click="onOk"
              class="rounded-[2px] bg-gold-gradient text-ink-900 px-4 py-2 text-sm font-medium hover:bg-gold-600 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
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