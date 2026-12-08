<script setup lang="ts">
interface Props {
  modelValue?: boolean
  id?: string
  name?: string
  disabled?: boolean
  required?: boolean
  label?: string
  error?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
}
</script>

<template>
  <!-- The 44px touch target lives on the label (clickable area); the box
       itself stays a compact 18px. Never put min-h/min-w on the input. -->
  <label
    :for="props.id"
    class="inline-flex min-h-[44px] items-center gap-3 cursor-pointer select-none rounded-[2px] focus-within:outline-2 focus-within:outline-gold-500 focus-within:outline-offset-2"
    :class="props.disabled ? 'opacity-50 cursor-not-allowed' : ''"
  >
    <input
      :id="props.id"
      :name="props.name"
      type="checkbox"
      :checked="props.modelValue"
      :disabled="props.disabled"
      :required="props.required"
      class="h-[18px] w-[18px] shrink-0 cursor-pointer rounded-[2px]
             focus:outline-none disabled:cursor-not-allowed"
      :class="props.error ? 'accent-danger' : 'accent-gold-600'"
      @change="onChange"
    />
    <span v-if="props.label" class="text-sm text-ink-800 leading-snug">{{ props.label }}</span>
    <slot v-else />
  </label>
</template>
