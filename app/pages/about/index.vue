<script setup lang="ts">
import { computed } from 'vue'
import { useContent } from '~/composables/useContent'
import { useAchievements } from '~/composables/useAchievements'
import { useCapabilities } from '~/composables/useCapabilities'
import { resolveIcon } from '~/components/home/iconMap'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import { useSeo } from '~/composables/useSeo'

// Transparent header over the dark hero, light bar on scroll (SiteHeader).
definePageMeta({ headerTheme: 'overlay' })

const { blocks } = useContent()
const { achievements } = useAchievements()
const { capabilities } = useCapabilities()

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
  blocks.value['about.founders.eyebrow']?.value ?? 'Meet Our Founders',
)
const foundersHeading = computed(() =>
  blocks.value['about.founders.heading']?.value ??
    'The People Behind Mittal Events',
)

type FounderKey = 'yash' | 'vishal' | 'kavya'

const founders = computed(() => {
  const order: FounderKey[] = ['yash', 'vishal', 'kavya']
  return order.map((key) => ({
    key,
    name: blocks.value[`about.founder.${key}.name`]?.value ?? '',
    role: blocks.value[`about.founder.${key}.role`]?.value ?? '',
    story: blocks.value[`about.founder.${key}.story`]?.value ?? '',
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

const capEyebrow = computed(() =>
  blocks.value['about.capabilities.eyebrow']?.value ?? 'What We Offer',
)
const capHeading = computed(() =>
  blocks.value['about.capabilities.heading']?.value ?? 'Our Capabilities',
)
const capIntro = computed(() =>
  blocks.value['about.capabilities.intro']?.value ?? '',
)
const capLinkLabel = computed(() =>
  blocks.value['about.capabilities.linkLabel']?.value ?? 'Explore All Services',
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

const heroDarkGradient =
  'linear-gradient(135deg, var(--color-ink-950) 0%, var(--color-ink-800) 45%, var(--color-ink-950) 100%)'
</script>

<template>
  <div>
    <!-- Hero: dark atmospheric band, H1 from content block -->
    <section class="relative w-full overflow-hidden py-24 md:py-32">
      <div class="absolute inset-0" :style="{ background: heroDarkGradient }" aria-hidden="true" />
      <div class="relative container mx-auto px-5 md:px-8">
        <div class="max-w-3xl mx-auto text-center">
          <SectionHeading
            as="h1"
            tone="dark"
            class="mt-6 mb-6"
            style="font-size: clamp(2.75rem, 7vw, 5.25rem); line-height: 1.02;"
          >
            {{ heroHeading }}
          </SectionHeading>
          <p class="mt-6 text-lg md:text-xl text-ivory-100 leading-relaxed font-sans max-w-xl mx-auto">
            {{ heroSubheading }}
          </p>
        </div>
      </div>
    </section>

    <!-- Founders story: three typographic cards with initials monogram -->
    <section class="py-24 md:py-32 bg-ivory-100">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-16 text-center">
          <EyebrowLabel>{{ foundersEyebrow }}</EyebrowLabel>
          <SectionHeading class="mt-4">{{ foundersHeading }}</SectionHeading>
          <GoldRule class="mx-auto mt-8 mb-12 w-20" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div
            v-for="founder in founders"
            :key="founder.key"
            class="flex flex-col items-center text-center group"
          >
            <!-- Initials monogram: two letters from the founder's name -->
            <div
              class="relative w-24 h-24 mb-6 rounded-[2px] border border-stone-200 bg-white flex items-center justify-center group-hover:border-gold-500 transition-colors duration-300"
            >
              <span class="font-display text-[2rem] font-bold text-ink-900 select-none">
                {{ initials(founder.name) }}
              </span>
            </div>
            <h3 class="font-display text-xl font-medium leading-snug text-ink-900 mb-1">
              {{ founder.name }}
            </h3>
            <span class="text-xs uppercase tracking-[0.24em] text-stone-600 font-medium mb-4 block">
              {{ founder.role }}
            </span>
            <p
              v-html="founder.story"
              class="text-sm md:text-base leading-relaxed text-stone-600 max-w-xs mx-auto"
            />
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
    <section v-if="reasons.length > 0" class="py-24 md:py-32">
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

    <!-- Capabilities recap linked to /services -->
    <section class="py-24 md:py-32 bg-ivory-100">
      <div class="container mx-auto px-5 md:px-8">
        <div class="mb-12 text-center">
          <EyebrowLabel>{{ capEyebrow }}</EyebrowLabel>
          <SectionHeading class="mt-4">{{ capHeading }}</SectionHeading>
          <p v-if="capIntro" class="mt-6 text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            {{ capIntro }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div
            v-for="cap in capabilities"
            :key="cap.id"
            class="group flex flex-col items-center rounded-[2px] border border-ivory-200 bg-white p-8 hover:border-gold-500 transition-colors duration-300"
          >
            <div class="h-12 w-12 flex items-center justify-center rounded-[2px] border border-ivory-200 text-gold-700 mb-5 group-hover:border-gold-400 transition-colors">
              <component :is="resolveIcon(cap.icon)" class="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 class="font-display text-lg font-medium leading-snug text-ink-900 mb-3 text-center">
              {{ cap.title }}
            </h3>
            <p class="text-sm leading-relaxed text-stone-600 text-center">
              {{ cap.description }}
            </p>
          </div>
        </div>

        <div class="mt-16 text-center">
          <NuxtLink
            to="/services"
            class="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium font-sans text-gold-800 hover:text-gold-800 hover:letter-spacing-[0.02em] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          >
            {{ capLinkLabel }} <span>→</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Stats strip only if achievements exist -->
    <section v-if="hasAchievements" class="py-24 md:py-32 border-t border-ivory-200">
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
