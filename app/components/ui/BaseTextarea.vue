<script setup lang="ts">
interface Props {
  modelValue?: string
  placeholder?: string
  id?: string
  name?: string
  rows?: number
  disabled?: boolean
  required?: boolean
  maxlength?: number
  ariaLabel?: string
  error?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  rows: 4,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <textarea
    :id="props.id"
    :name="props.name"
    :rows="props.rows"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :disabled="props.disabled"
    :required="props.required"
    :maxlength="props.maxlength"
    :aria-label="props.ariaLabel"
    class="w-full rounded-[2px] border bg-ivory-50 px-3 py-2 text-sm text-ink-800 placeholder:text-stone-600
           min-h-[44px] transition-colors duration-200 resize-y
           border-ivory-200 focus:border-gold-500 focus:outline-2 focus:outline-gold-500 focus:outline-offset-2 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2
           disabled:opacity-50 disabled:cursor-not-allowed"
    :class="props.error ? 'border-danger' : ''"
    @input="onInput"
  ></textarea>
</template>