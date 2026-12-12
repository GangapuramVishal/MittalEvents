<script setup lang="ts">
import { computed } from 'vue'
interface Props {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  tone?: 'light' | 'dark'
}

const props = defineProps<Props>()

const toneClass = computed(() => {
  return props.tone === 'dark' ? 'text-ivory-100' : 'text-ink-900'
})
</script>

<template>
  <component
    :is="props.as || 'h2'"
    class="font-display font-semibold leading-[1.12] text-balance"
    :class="toneClass"
  >
    <slot />
  </component>
</template>