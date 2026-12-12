<script setup lang="ts">
import { MARQUEE_SERVICES } from '#shared/constants/services-marquee'

/**
 * Decorative scrolling strip of service names, overlaid at the bottom of
 * the hero video (rendered inside HeroSection). Transparent background
 * with a light blur — no solid black band — and a clean sans-serif style.
 * Labels come from the owner-approved frontend constant
 * (#shared/constants/services-marquee) — names only, no statistics or
 * event claims. The track renders the list twice for a seamless -50%
 * loop; the duplicate is aria-hidden. Animation pauses on hover and is
 * disabled under prefers-reduced-motion (main.css).
 */
const items = [...MARQUEE_SERVICES]
</script>

<template>
  <div
    aria-label="Our services"
    class="marquee-hover-pause absolute inset-x-0 bottom-0 z-[5] overflow-hidden border-t border-white/15 bg-ink-950/30 py-3.5 backdrop-blur-sm"
  >
    <div class="marquee-track flex w-max items-center">
      <div
        v-for="copy in 2"
        :key="copy"
        class="flex items-center"
        :aria-hidden="copy === 2 || undefined"
      >
        <template v-for="service in items" :key="`${copy}-${service.label}`">
          <span class="whitespace-nowrap font-sans text-[13px] font-medium uppercase tracking-[0.22em] text-ivory-100">
            <span class="mr-2" aria-hidden="true">{{ service.icon }}</span>{{ service.label }}
          </span>
          <span
            class="mx-5 inline-block h-1 w-1 rotate-45 bg-gold-300 shrink-0"
            aria-hidden="true"
          />
        </template>
      </div>
    </div>
  </div>
</template>
