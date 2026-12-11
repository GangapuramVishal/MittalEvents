<script setup lang="ts">
import { computed } from 'vue'
import { NAV_ITEMS } from '#shared/constants/navigation'
import type { SiteSetting, ServiceSummary, ContentBlockMap } from '#shared/types'

interface Props {
  settings: SiteSetting | null
  blocks: ContentBlockMap
  services: ServiceSummary[]
}

const props = defineProps<Props>()

const footerTagline = computed(() => {
  return props.blocks['global.footer.tagline']?.value ?? props.settings?.tagline ?? ''
})

const copyright = computed(() => {
  return props.blocks['global.footer.copyright']?.value ?? ''
})

const privacyLabel = computed(() => {
  return props.blocks['legal.privacy.title']?.value ?? 'Privacy Policy'
})

const termsLabel = computed(() => {
  return props.blocks['legal.terms.title']?.value ?? 'Terms of Service'
})

const formattedAddress = computed(() => {
  if (!props.settings) return ''
  return [props.settings.addressLine, props.settings.city, props.settings.state, props.settings.pincode]
    .filter(Boolean)
    .join(', ')
})

const whatsappLinks = computed(() => {
  if (!props.settings?.whatsappNumbers) return []
  return props.settings.whatsappNumbers
    .filter((w) => w.number)
    .map((w) => ({
      label: w.label || 'WhatsApp',
      href: `https://wa.me/${w.number.replace(/\D/g, '')}`,
    }))
})
</script>

<template>
  <footer class="bg-ink-950 border-t border-white/10">
    <div class="container mx-auto px-5 md:px-8 py-12 md:py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
        <!-- Col 1: Logo + tagline -->
        <div class="space-y-4">
          <NuxtLink to="/" class="flex min-h-[44px] items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" aria-label="MITTAL EVENTS, home">
            <NuxtImg src="/logo-mark.png" width="72" height="72" alt="" aria-hidden="true" class="h-[72px] w-[72px] shrink-0" />
            <div class="font-display text-xl font-medium leading-none text-ivory-100">MITTAL</div>
            <div class="flex flex-col items-start gap-0">
              <span class="font-sans text-xs tracking-[0.3em] uppercase leading-none text-gold-300">EVENTS</span>
              <span class="h-px mt-[3px] ml-1 w-3 bg-gold-500" />
            </div>
          </NuxtLink>
          <p v-if="footerTagline" class="text-stone-400 text-sm leading-relaxed">{{ footerTagline }}</p>
        </div>

        <!-- Col 2: Quick Links -->
        <nav class="space-y-3" aria-label="Quick links">
          <h2 class="font-display text-base font-medium text-ivory-100">Quick Links</h2>
          <ul class="space-y-2">
            <li v-for="item in NAV_ITEMS" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="inline-flex min-h-[44px] min-w-[44px] items-center text-sm font-sans text-stone-300 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- Col 3: Shop By -->
        <nav class="space-y-3" aria-label="Shop by occasion">
          <h2 class="font-display text-base font-medium text-ivory-100">Shop By</h2>
          <ul class="space-y-2">
            <li v-for="svc in props.services" :key="svc.id">
              <NuxtLink
                :to="`/services/${svc.slug}`"
                class="inline-flex min-h-[44px] min-w-[44px] items-center text-sm font-sans text-stone-300 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                {{ svc.name }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- Col 4: Contact info + WhatsApp -->
        <div class="space-y-3">
          <h2 class="font-display text-base font-medium text-ivory-100">Contact</h2>
          <address class="not-italic text-sm font-sans text-stone-300 space-y-2">
            <div v-if="formattedAddress" class="leading-relaxed">{{ formattedAddress }}</div>
            <div v-if="props.settings?.phoneNumbers" class="space-y-1">
              <a
                v-for="p in props.settings.phoneNumbers"
                :key="p.number"
                :href="`tel:${p.number.replace(/\D/g, '')}`"
                class="flex min-h-[44px] items-center text-stone-300 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                {{ p.label }}: {{ p.number }}
              </a>
            </div>
            <a
              v-if="props.settings?.publicEmail"
              :href="`mailto:${props.settings.publicEmail}`"
              class="flex min-h-[44px] items-center text-stone-300 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              {{ props.settings.publicEmail }}
            </a>
          </address>

          <div v-if="whatsappLinks.length" class="space-y-2 pt-2 border-t border-white/10">
            <span class="font-sans text-xs uppercase tracking-[0.1em] text-stone-400">WhatsApp</span>
            <a
              v-for="w in whatsappLinks"
              :key="w.href"
              :href="w.href"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-[44px] items-center gap-2 text-sm font-sans text-stone-300 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.52 3.48A11.9 11.9 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.17 1.6 5.98L0 24l6.18-1.62A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.22-3.48-8.52ZM12 22c-1.85 0-3.65-.5-5.22-1.44l-.37-.22-3.67.96.98-3.58-.24-.38A9.94 9.94 0 0 1 2 12c0-5.52 4.48-10 10-10s10 4.48 10 10-4.48 10-10 10Zm5.5-7.44c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.79.37c-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
              </svg>
              {{ w.label }}
            </a>
          </div>
        </div>
      </div>

      <!-- Bottom bar: copyright + policy links -->
      <div class="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p v-if="copyright" class="text-stone-400 text-sm">{{ copyright }}</p>
        <nav class="flex items-center gap-6" aria-label="Legal">
          <NuxtLink
            to="/privacy"
            class="inline-flex min-h-[44px] items-center text-sm font-sans text-stone-400 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          >
            {{ privacyLabel }}
          </NuxtLink>
          <NuxtLink
            to="/terms"
            class="inline-flex min-h-[44px] items-center text-sm font-sans text-stone-400 hover:text-gold-300 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          >
            {{ termsLabel }}
          </NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>