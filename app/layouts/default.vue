<script setup lang="ts">
import { computed } from 'vue'
import SiteHeader from '~/components/layout/SiteHeader.vue'
import SiteFooter from '~/components/layout/SiteFooter.vue'
import OfflineBanner from '~/components/layout/OfflineBanner.vue'
import PageBackdrop from '~/components/layout/PageBackdrop.vue'
import ToastHost from '~/components/ui/ToastHost.vue'
import WhatsAppButton from '~/components/ui/WhatsAppButton.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useContent } from '~/composables/useContent'
import { useServices } from '~/composables/useServices'
import { resolveWhatsAppNumber } from '~~/server/utils/whatsapp'

const route = useRoute()
const { settings } = useSiteSettings()
const { blocks } = useContent()
const { services } = useServices()

// Floating button: first WhatsApp number (or primary phone) + the default
// message — both from site_settings, never hardcoded.
const whatsappNumber = computed(() => resolveWhatsAppNumber(settings.value))
const whatsappMessage = computed(() => settings.value?.whatsappDefaultMessage ?? '')
</script>

<template>
  <div class="min-h-screen flex flex-col bg-ivory-50 font-sans">
    <SiteHeader :settings="settings" />
    <main class="relative isolate flex-1">
      <PageBackdrop v-if="route.meta.pageBackdrop" />
      <slot />
    </main>
    <SiteFooter :settings="settings" :blocks="blocks" :services="services" />
    <WhatsAppButton :digits="whatsappNumber" :message="whatsappMessage" />
    <OfflineBanner />
    <ToastHost />
  </div>
</template>