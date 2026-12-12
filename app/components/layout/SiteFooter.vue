<script setup lang="ts">
import { computed } from 'vue'
import { NAV_ITEMS } from '#shared/constants/navigation'
import { buildWhatsAppUrl, resolveWhatsAppNumber } from '~~/server/utils/whatsapp'
import WhatsAppIcon from '~/components/ui/WhatsAppIcon.vue'
import InstagramIcon from '~/components/ui/InstagramIcon.vue'
import FacebookIcon from '~/components/ui/FacebookIcon.vue'
import YoutubeIcon from '~/components/ui/YoutubeIcon.vue'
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

const instagramUrl = computed(() => props.settings?.instagramUrl?.trim() ?? '')
const facebookUrl = computed(() => props.settings?.facebookUrl?.trim() ?? '')
const youtubeUrl = computed(() => props.settings?.youtubeUrl?.trim() ?? '')

const whatsappHref = computed(() =>
  buildWhatsAppUrl(
    resolveWhatsAppNumber(props.settings),
    props.settings?.whatsappDefaultMessage ?? '',
  ),
)
</script>

<template>
  <footer class="bg-ink-950 border-t border-white/10">
    <div class="container mx-auto px-5 md:px-8 py-12 md:py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
        <!-- Col 1: Logo + tagline -->
        <div class="space-y-4">
          <NuxtLink to="/" class="flex min-h-[44px] items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" aria-label="MITTAL EVENTS, home">
            <NuxtImg src="/logo-mark.png" width="72" height="72" alt="" aria-hidden="true" class="h-[72px] w-[72px] shrink-0" />
            <div class="-ml-2 md:-ml-3 font-display text-2xl font-semibold leading-none text-ivory-100">MITTAL</div>
            <div class="flex flex-col items-start gap-0">
              <span class="font-sans text-xs tracking-[0.3em] uppercase leading-none text-gold-300">EVENTS</span>
              <span class="h-px mt-[3px] ml-1 w-3 bg-gold-500" />
            </div>
          </NuxtLink>
          <p v-if="footerTagline" class="text-stone-400 text-sm leading-relaxed">{{ footerTagline }}</p>
          <div v-if="instagramUrl || whatsappHref || facebookUrl || youtubeUrl" class="flex items-center gap-2">
            <a
              v-if="instagramUrl"
              :href="instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mittal Events on Instagram"
              class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-stone-300 transition-colors hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              <InstagramIcon class="h-5 w-5" />
            </a>
            <a
              v-if="whatsappHref"
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message Mittal Events on WhatsApp"
              class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-stone-300 transition-colors hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              <WhatsAppIcon class="h-5 w-5" />
            </a>
            <a
              v-if="facebookUrl"
              :href="facebookUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mittal Events on Facebook"
              class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-stone-300 transition-colors hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              <FacebookIcon class="h-5 w-5" />
            </a>
            <a
              v-if="youtubeUrl"
              :href="youtubeUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mittal Events on YouTube"
              class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-stone-300 transition-colors hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              <YoutubeIcon class="h-5 w-5" />
            </a>
          </div>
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

        <!-- Col 3: Occasions (services) -->
        <nav class="space-y-3" aria-label="Occasions">
          <h2 class="font-display text-base font-medium text-ivory-100">Occasions</h2>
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

        <!-- Col 4: Contact info -->
        <div class="space-y-3">
          <h2 class="font-display text-base font-medium text-ivory-100">Contact</h2>
          <address class="not-italic text-sm font-sans text-stone-300 space-y-2">
            <div v-if="formattedAddress" class="leading-relaxed">{{ formattedAddress }}</div>
            <div v-if="props.settings?.serviceArea" class="leading-relaxed text-stone-400">{{ props.settings.serviceArea }}</div>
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