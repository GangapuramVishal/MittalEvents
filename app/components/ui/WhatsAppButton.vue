<script setup lang="ts">
interface Props {
  message?: string
  disabled?: boolean
  ariaLabel?: string
}

const props = defineProps<Props>()

// Digits come from site_settings in production; hardcoded placeholder here
// (will be replaced in REQ-004 per the settings rule).
const digits = '8499898889'
</script>

<template>
  <a
    :href="`https://wa.me/${digits}?text=${encodeURIComponent(props.message || 'Hi Mittal Events, I would like to plan an event.')}`"
    target="_blank"
    rel="noopener noreferrer"
    class="fixed bottom-6 right-6 z-50 inline-flex items-center rounded-full border border-whatsapp bg-whatsapp px-5 py-3 text-sm font-medium text-white shadow-lg transition-colors duration-300"
    :class="props.disabled ? 'opacity-50 cursor-not-allowed' : ''"
    :aria-label="props.ariaLabel || 'Message on WhatsApp'"
  >
    <svg
      class="h-5 w-5 mr-2"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        class="stroke-white stroke-2"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 7a4 4 0 100 8 4 4 0 000-8zM16 14a4 4 0 11-8 0 4 4 0 018 0z"
      ></path>
    </svg>
    Message
  </a>
</template>