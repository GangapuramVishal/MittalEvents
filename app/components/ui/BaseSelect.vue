<script setup lang="ts">
interface Option {
  value: string
  label: string
}

interface Props {
  modelValue?: string
  options?: Option[]
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  required?: boolean
  ariaLabel?: string
  error?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  options: () => [],
  placeholder: 'Select…',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <select
    :id="props.id"
    :name="props.name"
    :value="props.modelValue"
    :disabled="props.disabled"
    :required="props.required"
    :aria-label="props.ariaLabel"
    class="w-full rounded-[2px] border bg-ivory-50 px-3 py-2 text-sm text-ink-800
           min-h-[44px] transition-colors duration-200 appearance-none
           border-ivory-200 focus:border-gold-500 focus:outline-none focus:ring-0
           disabled:opacity-50 disabled:cursor-not-allowed"
    :class="props.error ? 'border-danger' : ''"
    @change="onChange"
  >
    <option value="" disabled>{{ props.placeholder }}</option>
    <option
      v-for="opt in props.options"
      :key="opt.value"
      :value="opt.value"
    >
      {{ opt.label }}
    </option>
  </select>
</template>