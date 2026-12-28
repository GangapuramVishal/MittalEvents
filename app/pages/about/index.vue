<script setup lang="ts">
import { computed } from 'vue'
import { useContent } from '~/composables/useContent'
import { useAchievements } from '~/composables/useAchievements'
import { useSiteSettings } from '~/composables/useSiteSettings'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import { useSeo } from '~/composables/useSeo'
import { Mail } from '@lucide/vue'

definePageMeta({ pageBackdrop: true })

const { blocks } = useContent()
const { achievements } = useAchievements()
const { settings } = useSiteSettings()

const heroHeading = computed(() =>
  blocks.value['about.hero.heading']?.value ?? 'Our Story',
)

// REQ-019: DB-driven meta (content blocks), branded default OG image.
useSeo({
  title: heroHeading,
  description: computed(() =>
    blocks.value['about.hero.subheading']?.value?.trim() || undefined,
  ),
  path: '/about',
})
const heroSubheading = computed(() =>
  blocks.value['about.hero.subheading']?.value ??
    'Three friends. One dream. Every celebration, extraordinary.',
)

const foundersEyebrow = computed(() =>
  blocks.value['about.founders.eyebrow']?.value ?? 'Meet Our Directors',
)
const foundersHeading = computed(() =>
  blocks.value['about.founders.heading']?.value ??
    'The People Behind Mittal Events',
)

type FounderKey = 'yash' | 'vishal' | 'kavya'

const founders = computed(() => {
  const order: FounderKey[] = ['yash', 'kavya', 'vishal']
  const roleFallbacks: Record<FounderKey, string> = {
    yash: 'Founder & Director',
    vishal: 'Director',
    kavya: 'Director',
  }
  return order.map((key) => ({
    key,
    name: blocks.value[`about.founder.${key}.name`]?.value ?? '',
    role: blocks.value[`about.founder.${key}.role`]?.value ?? roleFallbacks[key],
    story: blocks.value[`about.founder.${key}.story`]?.value ?? '',
    image: blocks.value[`about.founder.${key}.image`]?.value?.trim() ?? '',
    // Per-director email from content blocks; falls back to the shared
    // public email from site_settings (never hardcoded — CLAUDE.md §5).
    email:
      blocks.value[`about.founder.${key}.email`]?.value?.trim() ||
      settings.value?.publicEmail?.trim() ||
      '',
  }))
})

const valuesHeading = computed(() =>
  blocks.value['about.values.heading']?.value ?? 'Why Mittal Events',
)
const valuesEyebrow = computed(() =>
  blocks.value['about.values.eyebrow']?.value ?? 'Our Values',
)
const valuesIntro = computed(() =>
  blocks.value['about.values.intro']?.value ?? '',
)

const reasons = computed(() => {
  const items: string[] = []
  for (let i = 1; i <= 6; i++) {
    const value = blocks.value[`about.values.reason.${i}`]?.value
    if (value) items.push(value)
  }
  return items
})

const hasAchievements = computed(() => achievements.value.length > 0)

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2)
}
</script>

<template>
  <div>
    <!-- Hero: sits on the shared faded page backdrop, H1 from content block -->
    <section class="relative w-full pt-28 pb-12 md:pt-36 md:pb-16">
      <div class="relative container mx-auto px-5 md:px-8">
        <div class="max-w-3xl mx-auto text-center">
          <SectionHeading
            as="h1"
            class="mt-6 mb-6"
            style="font-size: clamp(2.75rem, 7vw, 5.25rem); line-height: 1.02;"
          >
            {{ heroHeading }}
          </SectionHeading>
          <p class="mt-6 text-lg md:text-xl text-black leading-relaxed font-sans max-w-xl mx-auto">
            {{ heroSubheading }}
          </p>
        </div>
      </div>
    </section>

    <!-- Founders story: alternating split rows — monogram art panel + matter -->
    <section class="py-12 md:py-16 bg-ivory-100">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-16 text-center">
          <EyebrowLabel>{{ foundersEyebrow }}</EyebrowLabel>
          <SectionHeading class="mt-4">{{ foundersHeading }}</SectionHeading>
          <GoldRule class="mx-auto mt-8 mb-12 w-20" />
        </div>

        <div class="flex flex-col gap-14 md:gap-20">
          <div
            v-for="(founder, index) in founders"
            :key="founder.key"
            class="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16"
          >
            <!-- Director art panel: uploaded photo (IMAGE_URL block) or
                 typographic monogram fallback; gold hairline overlays on top -->
            <div
              :class="[
                index % 2 === 1 ? 'md:order-2' : '',
                'group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2px] border border-gold-700/40 bg-linear-to-b from-ink-600 via-ink-800 to-ink-950 shadow-xl shadow-ink-950/30 md:aspect-[4/5]',
              ]"
            >
              <!-- Uploaded photo paints first (behind the overlay hairlines) -->
              <NuxtImg
                v-if="founder.image"
                :src="founder.image"
                :alt="founder.name"
                format="webp"
                width="600"
                height="750"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-cover"
              />
              <!-- Monogram fallback when no image is uploaded -->
              <span
                v-else
                class="select-none bg-linear-to-br from-gold-200 via-gold-500 to-gold-700 bg-clip-text font-display text-[clamp(4rem,12vw,8rem)] font-bold leading-none text-transparent"
              >
                {{ initials(founder.name) }}
              </span>
              <span
                aria-hidden="true"
                class="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-300 to-transparent"
              />
              <span
                aria-hidden="true"
                class="pointer-events-none absolute inset-2 rounded-[2px] border border-gold-400/15 transition-colors duration-500 group-hover:border-gold-400/50"
              />
              <span
                aria-hidden="true"
                class="pointer-events-none absolute inset-0 bg-linear-to-t from-gold-900/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 ease-luxe group-hover:opacity-100"
              />
            </div>

            <!-- Matter -->
            <div :class="[index % 2 === 1 ? 'md:order-1' : '', 'text-center md:text-left']">
              <h3 class="font-display text-2xl font-medium leading-snug text-ink-900 md:text-3xl">
                {{ founder.name }}
              </h3>
              <span class="mt-2 block font-sans text-xs font-medium uppercase tracking-[0.24em] text-black">
                {{ founder.role }}
              </span>
              <span
                aria-hidden="true"
                class="mx-auto mt-5 mb-5 block h-px w-20 bg-linear-to-r from-transparent via-gold-300 to-transparent md:mx-0"
              />
              <p
                v-html="founder.story"
                class="mx-auto max-w-md text-sm leading-relaxed text-stone-600 md:mx-0 md:text-base"
              />
              <a
                v-if="founder.email"
                :href="`mailto:${founder.email}`"
                class="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-sans text-ink-800 hover:text-gold-800 transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <Mail class="h-4 w-4 text-gold-700" aria-hidden="true" />
                {{ founder.email }}
              </a>
            </div>
          </div>
        </div>

        <div class="mt-16 text-center">
          <BaseButton as="a" href="/enquire" variant="primary" size="lg">
            Start Planning
          </BaseButton>
        </div>
      </div>
    </section>

    <!-- Values / why-us section (editable content blocks) -->
    <section v-if="reasons.length > 0" class="py-12 md:py-16">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-16 text-center">
          <EyebrowLabel>{{ valuesEyebrow }}</EyebrowLabel>
          <SectionHeading class="mt-4">{{ valuesHeading }}</SectionHeading>
          <p
            v-if="valuesIntro"
            class="mt-6 text-lg md:text-xl text-stone-600 leading-relaxed max-w-2xl mx-auto"
          >
            {{ valuesIntro }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <div
            v-for="(reason, i) in reasons"
            :key="i"
            class="rounded-[2px] border border-ivory-200 bg-white p-8 hover:border-gold-500 transition-colors duration-300"
          >
            <GoldRule class="mb-5 w-12" />
            <h3 class="font-display text-lg font-medium leading-snug text-ink-900 mb-3">
              {{ reason }}
            </h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats strip only if achievements exist -->
    <section v-if="hasAchievements" class="py-12 md:py-16 border-t border-ivory-200">
      <div class="container mx-auto px-5 md:px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-12">
          <div v-for="ach in achievements" :key="ach.id" class="text-center">
            <div class="text-3xl md:text-4xl font-display font-bold text-ink-900 mb-2">
              {{ ach.value }}{{ ach.suffix ?? '' }}
            </div>
            <p class="text-sm text-stone-600 uppercase tracking-[0.12em]">
              {{ ach.label }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
