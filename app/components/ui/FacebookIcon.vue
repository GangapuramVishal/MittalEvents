<script setup lang="ts">
/**
 * Facebook glyph (newer lucide versions dropped brand icons). Stroke style
 * matches lucide so it sits consistently next to the other social icons.
 */
interface Props {
  class?: string
}

const props = withDefaults(defineProps<Props>(), { class: 'h-6 w-6' })
</script>

<template>
  <svg
    :class="props.class"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M18 2h-4a4 4 0 0 0-4 4v3H7v4h3v8h4v-8h3l1-4h-4V6a1 1 0 0 1 1-1h3z" />
  </svg>
</template>
