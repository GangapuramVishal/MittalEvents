<script setup lang="ts">
import { computed } from 'vue'
import { buildWhatsAppUrl } from '~~/server/utils/whatsapp'
import WhatsAppIcon from '~/components/ui/WhatsAppIcon.vue'

interface Props {
  digits?: string
  message?: string
  disabled?: boolean
  ariaLabel?: string
}

const props = defineProps<Props>()

// Number and message come from site_settings via the layout — nothing is
// hardcoded here. buildWhatsAppUrl strips non-digits and encodes the text.
const href = computed(() => buildWhatsAppUrl(props.digits ?? '', props.message ?? ''))
</script>

<template>
  <a
    v-if="href"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    class="fixed bottom-6 right-6 z-50 inline-flex items-center justify-center w-12 h-12 rounded-full border border-whatsapp bg-whatsapp px-4 text-white shadow-lg transition-all duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
    :class="props.disabled ? 'opacity-50 cursor-not-allowed' : ''"
    :aria-label="props.ariaLabel || 'Message on WhatsApp'"
  >
    <WhatsAppIcon class="h-6 w-6" />
  </a>
</template>
