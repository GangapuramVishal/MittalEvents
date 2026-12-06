<script setup lang="ts">
import { computed } from 'vue'
interface Props {
  tone?: 'light' | 'dark'
}

const props = defineProps<Props>()

const classes = computed(() => {
  const base = 'block font-sans text-xs font-medium uppercase'
  const tone =
    props.tone === 'dark'
      ? 'text-gold-300'
      : 'text-gold-600'
  return `${base} ${tone}`
})
</script>

<template>
  <span :class="classes" style="letter-spacing: 0.24em">
    <slot />
  </span>
</template>