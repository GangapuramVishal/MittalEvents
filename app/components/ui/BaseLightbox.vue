<script setup lang="ts">
import { computed } from 'vue'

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
</script>

<template>
  <div v-if="isActive" class="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
    <!-- Overlay -->
    <div
      class="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
      @click="emit('update:modelValue', false)"
    ></div>

    <!-- Lightbox content -->
    <div class="relative transform transition-all duration-300">
      <button
        @click="emit('update:modelValue', false)"
        class="absolute top-4 right-4 text-ink-900 hover:text-gold-600 z-10"
        aria-label="Close lightbox"
      >
        <svg
          class="h-6 w-6"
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

      <div class="relative w-full max-w-2xl">
        <img
          :src="props.image"
          :alt="props.alt || ''"
          class="w-full h-auto rounded-[2px] object-contain"
        />
        <div v-if="props.caption" class="mt-4 text-center text-sm text-stone-400">
          {{ props.caption }}
        </div>
      </div>
    </div>
  </div>
</template>