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
  <label
    :for="props.id"
    class="inline-flex items-start gap-3 cursor-pointer select-none"
    :class="props.disabled ? 'opacity-50 cursor-not-allowed' : ''"
  >
    <input
      :id="props.id"
      :name="props.name"
      type="checkbox"
      :checked="props.modelValue"
      :disabled="props.disabled"
      :required="props.required"
      class="mt-0.5 h-5 w-5 min-h-[44px] min-w-[44px] rounded-[2px] border-ivory-200
             text-gold-500 focus:ring-gold-500 focus:ring-offset-0 cursor-pointer
             disabled:cursor-not-allowed"
      :class="props.error ? 'border-danger' : ''"
      @change="onChange"
    />
    <span v-if="props.label" class="text-sm text-ink-800">{{ props.label }}</span>
    <slot v-else />
  </label>
</template>