<script setup lang="ts">
import { computed } from 'vue'

interface Tab {
  value: string
  label: string
}

interface Props {
  modelValue?: string
  options: Tab[]
  disabled?: (value: string) => boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const activeIndex = computed(
  () => props.options.findIndex((o) => o.value === String(props.modelValue)),
)

function tabClasses(index: number): string {
  const base =
    'flex min-h-[44px] flex-1 items-center justify-center rounded-[2px] px-4 py-2 text-sm font-medium font-sans text-ink-700 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2'

  if (activeIndex.value === index) {
    return `${base} text-gold-800 border-b border-gold-300 bg-gold-50`
  }
  return base
}
</script>

<template>
  <div class="rounded-[2px] bg-ivory-50 overflow-hidden font-sans">
    <div class="flex" role="tablist">
      <button
        v-for="(opt, index) in props.options"
        :key="opt.value"
        role="tab"
        :aria-selected="activeIndex === index"
        :class="tabClasses(index)"
        :disabled="props.disabled?.(opt.value)"
        @click="emit('update:modelValue', opt.value)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>