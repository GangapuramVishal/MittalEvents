<script setup lang="ts">
import { useSiteSettings } from '~/composables/useSiteSettings'
import { useContent } from '~/composables/useContent'
import { useServices } from '~/composables/useServices'
import { useCapabilities } from '~/composables/useCapabilities'
import { usePortfolio } from '~/composables/usePortfolio'
import { useAchievements } from '~/composables/useAchievements'
import { useTestimonials } from '~/composables/useTestimonials'

import HeroSection from '~/components/home/HeroSection.vue'
// import TrustStrip from '~/components/home/TrustStrip.vue'
import ServicesGrid from '~/components/home/ServicesGrid.vue'
import CapabilitiesRow from '~/components/home/CapabilitiesRow.vue'
import FeaturedWork from '~/components/home/FeaturedWork.vue'
import ProcessSteps from '~/components/home/ProcessSteps.vue'
import AchievementsStrip from '~/components/home/AchievementsStrip.vue'
import TestimonialsSection from '~/components/home/TestimonialsSection.vue'
import CtaBand from '~/components/home/CtaBand.vue'

// Transparent header over the dark hero, light bar on scroll (SiteHeader).
definePageMeta({ headerTheme: 'overlay' })

const { settings } = useSiteSettings()
const { blocks } = useContent()
const { services } = useServices()
const { capabilities } = useCapabilities()
const { events } = usePortfolio()
const { achievements } = useAchievements()
const { testimonials } = useTestimonials()

// REQ-019: DB-driven meta. Review markup is emitted only when genuine
// published testimonials exist (testimonials is empty otherwise).
useSeo({
  title: computed(() => {
    const name = settings.value?.businessName?.trim()
    const tagline = blocks.value['home.hero.tagline']?.value?.trim() || settings.value?.tagline?.trim()
    if (!name) return null
    return tagline ? `${name} — ${tagline}` : name
  }),
  description: computed(() =>
    blocks.value['home.hero.subheading']?.value?.trim()
    || settings.value?.serviceArea?.trim()
    || undefined,
  ),
  path: '/',
  testimonials: computed(() => testimonials.value),
})
</script>

<template>
  <div>
    <HeroSection :settings="settings" :blocks="blocks" />
    <!-- TrustStrip -->
    <!-- <TrustStrip :blocks="blocks" /> -->
    <ServicesGrid :services="services" :blocks="blocks" />
    <CapabilitiesRow :capabilities="capabilities" :blocks="blocks" />
    <FeaturedWork v-if="events.length > 0" :events="events" :blocks="blocks" />
    <ProcessSteps :blocks="blocks" />
    <AchievementsStrip v-if="achievements.length > 0" :achievements="achievements" :blocks="blocks" />
    <TestimonialsSection v-if="testimonials.length > 0" :testimonials="testimonials" :blocks="blocks" />
    <CtaBand :settings="settings" :blocks="blocks" />
  </div>
</template>
