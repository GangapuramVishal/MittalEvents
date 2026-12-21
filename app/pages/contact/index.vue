<script setup lang="ts">
import { computed } from 'vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useContent } from '~/composables/useContent'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import WhatsAppIcon from '~/components/ui/WhatsAppIcon.vue'
import InstagramIcon from '~/components/ui/InstagramIcon.vue'
import FacebookIcon from '~/components/ui/FacebookIcon.vue'
import YoutubeIcon from '~/components/ui/YoutubeIcon.vue'
import { buildWhatsAppUrl } from '~~/server/utils/whatsapp'
import { useSeo } from '~/composables/useSeo'

definePageMeta({ pageBackdrop: true })

const { settings } = useSiteSettings()
const { blocks } = useContent()

const contactEyebrow = computed(() =>
  blocks.value['contact.heading']?.value ?? 'Get in Touch'
)

// REQ-019: DB-driven meta. First heading promoted h2 -> h1 below.
useSeo({
  title: contactEyebrow,
  description: computed(() =>
    blocks.value['contact.note']?.value?.trim()
    || settings.value?.serviceArea?.trim()
    || undefined,
  ),
  path: '/contact',
})
const contactNote = computed(() => blocks.value['contact.note']?.value)

// Address lines are rendered one per line rather than comma-joined so the
// card reads like a postal address on both 375px and desktop.
const addressLines = computed(() => {
  if (!settings.value) return []
  const cityLine = [settings.value.city, settings.value.state]
    .filter(Boolean)
    .join(', ')
  return [
    settings.value.addressLine,
    cityLine,
    settings.value.pincode,
  ].filter((line): line is string => !!line && line.trim() !== '')
})

const serviceArea = computed(() => settings.value?.serviceArea?.trim() ?? '')

// Display keeps the stored international format (+91 …); the href is
// digits-only so dialers and wa.me accept it.
const phoneNumbers = computed(() => {
  if (!settings.value?.phoneNumbers) return []
  return settings.value.phoneNumbers
    .filter((p) => p.number)
    .map((p) => ({
      label: p.label || 'Phone',
      display: p.number,
      href: `tel:${p.number.replace(/\D/g, '')}`,
    }))
})

const whatsappNumbers = computed(() => {
  if (!settings.value?.whatsappNumbers) return []
  const message = settings.value.whatsappDefaultMessage ?? ''
  return settings.value.whatsappNumbers
    .filter((w) => w.number)
    .map((w) => ({
      label: w.label || 'WhatsApp',
      display: w.number,
      href: buildWhatsAppUrl(w.number, message),
    }))
    .filter((w) => w.href !== '')
})

const publicEmail = computed(() => settings.value?.publicEmail?.trim() ?? '')
const mapEmbedUrl = computed(() => settings.value?.mapEmbedUrl?.trim() ?? '')

const socialLinks = computed(() => {
  const s = settings.value
  if (!s) return []
  return [
    { key: 'instagram', label: 'Instagram', href: s.instagramUrl?.trim() ?? '', icon: InstagramIcon },
    { key: 'facebook', label: 'Facebook', href: s.facebookUrl?.trim() ?? '', icon: FacebookIcon },
    { key: 'youtube', label: 'YouTube', href: s.youtubeUrl?.trim() ?? '', icon: YoutubeIcon },
  ].filter((link) => link.href !== '')
})

// Shared card shell so every tile has identical surface, hairline and
// hover treatment (steering §2: 2px radius, 1px borders, no shadows).
const cardClass =
  'flex h-full flex-col rounded-[2px] border border-ivory-200 bg-white p-6 ' +
  'transition-colors duration-300 hover:border-gold-500 md:p-7'

const iconBoxClass =
  'mb-5 flex h-11 w-11 items-center justify-center rounded-[2px] ' +
  'border border-ivory-200 text-gold-700'

const cardTitleClass = 'font-display text-lg font-medium leading-snug text-ink-900'

const linkClass =
  'inline-flex min-h-[44px] items-center text-ink-800 transition-colors ' +
  'hover:text-gold-700 focus-visible:outline-2 focus-visible:outline-gold-500 ' +
  'focus-visible:outline-offset-2'
</script>

<template>
  <div>
    <!-- Intro: sits on the shared faded page backdrop. pt clears the fixed
         SiteHeader (~76px) so the h1 is never hidden behind the nav bar. -->
    <section class="pt-28 pb-10 md:pt-36 md:pb-14">
      <div class="container mx-auto max-w-[1240px] px-5 md:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <EyebrowLabel>Contact</EyebrowLabel>
          <SectionHeading as="h1" class="mt-4 text-3xl md:text-5xl">
            {{ contactEyebrow }}
          </SectionHeading>
          <GoldRule class="mx-auto mt-8 w-20" />
          <p
            v-if="contactNote"
            class="mt-8 text-base leading-relaxed text-black md:text-lg"
          >
            {{ contactNote }}
          </p>
        </div>
      </div>
    </section>

    <!-- Contact cards. Every tile is omitted when its setting is empty
         (content integrity §5) — the grid reflows, no placeholders. -->
    <section class="pb-12 md:pb-16">
      <div class="container mx-auto max-w-[1240px] px-5 md:px-8">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <!-- Call -->
          <div v-if="phoneNumbers.length" :class="cardClass">
            <span :class="iconBoxClass">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
              </svg>
            </span>
            <h2 :class="cardTitleClass">Call Us</h2>
            <ul class="mt-3 space-y-1">
              <li v-for="pn in phoneNumbers" :key="pn.href" class="text-sm">
                <a :href="pn.href" :class="linkClass">
                  <span class="text-stone-500">{{ pn.label }}:</span>
                  <span class="ml-2 font-medium">{{ pn.display }}</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- WhatsApp -->
          <div v-if="whatsappNumbers.length" :class="cardClass">
            <span :class="iconBoxClass">
              <WhatsAppIcon class="h-5 w-5" />
            </span>
            <h2 :class="cardTitleClass">WhatsApp</h2>
            <p class="mt-3 text-sm leading-relaxed text-stone-600">
              Message us directly — we usually reply the same day.
            </p>
            <ul class="mt-4 space-y-2">
              <li v-for="wn in whatsappNumbers" :key="wn.href">
                <a
                  :href="wn.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-ivory-200 px-3 text-sm font-medium text-ink-800 transition-colors hover:border-gold-500 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
                >
                  <WhatsAppIcon class="h-4 w-4 text-whatsapp" />
                  <span>{{ wn.label }}</span>
                  <span class="text-stone-500">{{ wn.display }}</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Email -->
          <div v-if="publicEmail" :class="cardClass">
            <span :class="iconBoxClass">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
              </svg>
            </span>
            <h2 :class="cardTitleClass">Email</h2>
            <p class="mt-3 text-sm leading-relaxed text-stone-600">
              Share your brief, guest count and preferred dates.
            </p>
            <a
              :href="`mailto:${publicEmail}`"
              class="mt-3 inline-flex min-h-[44px] items-center break-all text-sm font-medium text-gold-800 transition-colors hover:text-gold-700 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            >
              {{ publicEmail }}
            </a>
          </div>

          <!-- Visit -->
          <div v-if="addressLines.length" :class="cardClass">
            <span :class="iconBoxClass">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>
            </span>
            <h2 :class="cardTitleClass">Visit Us</h2>
            <address class="mt-3 space-y-1 text-sm not-italic leading-relaxed text-stone-600">
              <span v-for="line in addressLines" :key="line" class="block">{{ line }}</span>
            </address>
          </div>

          <!-- Service area -->
          <div v-if="serviceArea" :class="cardClass">
            <span :class="iconBoxClass">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3 7.5 7.03 7.5 12s2.015 9 4.5 9Zm-8.716-6h17.432M3.284 9h17.432" />
              </svg>
            </span>
            <h2 :class="cardTitleClass">Where We Work</h2>
            <p class="mt-3 text-sm leading-relaxed text-stone-600">
              {{ serviceArea }}
            </p>
          </div>

          <!-- Social -->
          <div v-if="socialLinks.length" :class="cardClass">
            <span :class="iconBoxClass">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
              </svg>
            </span>
            <h2 :class="cardTitleClass">Follow Our Work</h2>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <a
                v-for="link in socialLinks"
                :key="link.key"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="link.label"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-ivory-200 text-ink-800 transition-colors hover:border-gold-500 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <component :is="link.icon" class="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Map (site_settings.mapEmbedUrl) — omitted when not configured. -->
    <section v-if="mapEmbedUrl" class="pb-12 md:pb-16">
      <div class="container mx-auto max-w-[1240px] px-5 md:px-8">
        <div class="overflow-hidden rounded-[2px] border border-ivory-200 bg-white">
          <iframe
            :src="mapEmbedUrl"
            title="Mittal Events location map"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            class="block h-[280px] w-full border-0 md:h-[380px]"
          />
        </div>
      </div>
    </section>

    <!-- Single route to the enquiry form, which lives on /enquire. -->
    <section class="border-t border-ivory-200 bg-ivory-100 py-12 md:py-16">
      <div class="container mx-auto max-w-[1240px] px-5 md:px-8">
        <div class="mx-auto max-w-xl text-center">
          <SectionHeading class="text-2xl md:text-3xl">
            Planning something?
          </SectionHeading>
          <p class="mt-4 text-base leading-relaxed text-stone-600">
            Share your date, city and guest count — we will come back to you
            with a tailored plan.
          </p>
          <BaseButton as="a" href="/enquire" variant="primary" size="lg" class="mt-8">
            Start an Enquiry
          </BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>
