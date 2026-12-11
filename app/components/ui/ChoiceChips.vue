<script setup lang="ts">
interface Option {
  value: string
  label: string
}

interface Props {
  modelValue?: string | null
  options: Option[]
  disabled?: boolean
  error?: boolean
  showNotSureYet?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  disabled: false,
  error: false,
  showNotSureYet: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const isSelected = (value: string | null) =>
  value !== undefined && value !== null && String(value).length > 0
    ? String(props.modelValue) === String(value)
    : props.modelValue === null

function select(value: string | null) {
  emit('update:modelValue', value)
}

function chipClasses(selected: boolean): string {
  const base =
    'inline-flex min-h-[44px] items-center rounded-[2px] border px-3 py-1.5 text-sm font-medium font-sans transition-colors duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2'
  if (selected) return `${base} border-gold-500 bg-gold-50 text-gold-700`
  if (props.error) return `${base} border-danger text-danger`
  if (props.disabled) return `${base} border-stone-300 bg-stone-50 text-stone-400 cursor-not-allowed`
  return `${base} border-stone-300 bg-ivory-50 text-ink-800 hover:border-gold-400`
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <template v-if="props.showNotSureYet">
      <button
        type="button"
        :class="chipClasses(props.modelValue === null)"
        :disabled="props.disabled"
        :aria-pressed="props.modelValue === null"
        @click="select(null)"
      >
        Not sure yet
      </button>
    </template>
    <button
      v-for="option in props.options"
      :key="option.value"
      type="button"
      :class="chipClasses(isSelected(option.value))"
      :disabled="props.disabled"
      :aria-pressed="isSelected(option.value)"
      @click="select(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>