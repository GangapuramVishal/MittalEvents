<script setup lang="ts">
interface Props {
  label?: string
  htmlFor?: string
  required?: boolean
  error?: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="props.label"
      :for="props.htmlFor"
      class="text-sm font-medium text-ink-800 font-sans"
    >
      {{ props.label }}
      <span v-if="props.required" class="text-danger">*</span>
    </label>
    <slot />
  </div>
</template>