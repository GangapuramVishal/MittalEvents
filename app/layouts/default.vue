<script setup lang="ts">
import { computed } from 'vue'
import SiteHeader from '~/components/layout/SiteHeader.vue'
import SiteFooter from '~/components/layout/SiteFooter.vue'
import WhatsAppButton from '~/components/ui/WhatsAppButton.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useContent } from '~/composables/useContent'
import { useServices } from '~/composables/useServices'

const { settings } = useSiteSettings()
const { blocks } = useContent()
const { services } = useServices()

const whatsappDigits = computed(() => {
  return (settings.value?.whatsappNumbers?.[0]?.number || '').replace(/\D/g, '')
})
const whatsappMessage = computed(() => settings.value?.whatsappDefaultMessage || undefined)
</script>

<template>
  <div class="min-h-screen flex flex-col bg-ivory-50 font-sans">
    <SiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter :settings="settings" :blocks="blocks" :services="services" />
    <WhatsAppButton :digits="whatsappDigits" :message="whatsappMessage" />
  </div>
</template>