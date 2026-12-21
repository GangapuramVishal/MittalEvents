<script setup lang="ts">
import { computed } from 'vue'
interface Props {
  tone?: 'light' | 'dark'
}

const props = defineProps<Props>()

const classes = computed(() => {
  const base = 'block font-sans text-xs font-medium uppercase weight-1000'
  // Light tone: gold-600 is 3.12:1 on ivory (REQ-022 contrast audit);
  // gold-800 is 7.05:1. Dark tone gold-300 on ink is 12.23:1.
  const tone =
    props.tone === 'dark'
      ? 'text-gold-300'
      : 'text-black'
  return `${base} ${tone}`
})
</script>

<template>
  <span :class="classes" style="letter-spacing: 0.24em">
    <slot />
  </span>
</template>