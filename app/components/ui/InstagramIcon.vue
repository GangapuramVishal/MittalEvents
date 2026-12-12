<script setup lang="ts">
/**
 * Instagram glyph (newer lucide versions dropped brand icons). Stroke style
 * matches lucide so it sits consistently next to the other header icons.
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
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
</template>
