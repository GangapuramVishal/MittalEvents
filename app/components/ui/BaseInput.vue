<script setup lang="ts">
interface Props {
  modelValue?: string
  type?: string
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  required?: boolean
  autocomplete?: string
  ariaLabel?: string
  error?: boolean
  inputmode?: 'search' | 'email' | 'url' | 'decimal' | 'numeric' | 'text' | 'none' | 'tel'
  min?: string
  maxlength?: number
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  modelValue: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <!-- Date inputs get a direct box-shadow ring too: Chrome does not
       render outline (or v4 ring composition) on input[type=date]
       (measured REQ-022), so outline-only left the event-date field
       with no visible focus indicator. -->
  <input
    :id="props.id"
    :name="props.name"
    :type="props.type"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :disabled="props.disabled"
    :required="props.required"
    :autocomplete="props.autocomplete"
    :inputmode="props.inputmode"
    :min="props.min"
    :maxlength="props.maxlength"
    :aria-label="props.ariaLabel"
    :aria="props.error ? 'true' : undefined"
    class="w-full rounded-[2px] border bg-ivory-50 px-3 py-2 text-sm text-ink-800 placeholder:text-stone-600
           min-h-[44px] transition-colors duration-200
           border-ivory-200 focus:border-gold-500 focus:outline-2 focus:outline-gold-500 focus:outline-offset-2 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2
           disabled:opacity-50 disabled:cursor-not-allowed"
    :class="[
      props.error ? 'border-danger' : '',
      props.type === 'date' ? 'focus:shadow-[0_0_0_2px_var(--color-gold-500),0_0_0_4px_var(--color-ivory-50)] focus-within:shadow-[0_0_0_2px_var(--color-gold-500),0_0_0_4px_var(--color-ivory-50)]' : '',
    ]"
    @input="onInput"
  />
</template>