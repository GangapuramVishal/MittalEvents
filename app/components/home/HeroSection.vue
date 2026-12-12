<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
// ServicesMarquee temporarily disabled by owner (2026-12-12) — uncomment
// the import and the <ServicesMarquee /> usage at the bottom of the template
// to re-enable the hero marquee strip.
// import ServicesMarquee from '~/components/home/ServicesMarquee.vue'

interface Props {
  settings: import('#shared/types').SiteSetting | null
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const eyebrow = computed(() =>
  props.blocks['home.hero.eyebrow']?.value ?? props.settings?.serviceArea ?? '',
)

const tagline = computed(() =>
  props.blocks['home.hero.tagline']?.value ?? props.settings?.tagline ?? 'Every Occasion Deserves Extraordinary',
)

// Display treatment: the final word of the tagline is set in italic gold
// gradient (editorial accent, cf. reference screenshots). Purely presentational
// — the underlying copy stays the admin-edited tagline.
const taglineWords = computed(() => tagline.value.trim().split(/\s+/).filter(Boolean))
const taglineLead = computed(() => taglineWords.value.slice(0, -1).join(' '))
const taglineAccent = computed(() => taglineWords.value[taglineWords.value.length - 1] ?? '')

const subheading = computed(() =>
  props.blocks['home.hero.subheading']?.value ?? 'We plan, curate and celebrate moments that last a lifetime.',
)

const primaryCta = computed(() =>
  props.blocks['home.hero.primaryCta']?.value ?? 'Plan Your Event',
)

const secondaryCta = computed(() =>
  props.blocks['home.hero.secondaryCta']?.value ?? 'Explore Services',
)

// Hero background media — admin-editable content blocks, never hardcoded:
// - home.hero.imageUrl (IMAGE_URL via MediaPicker; also the video poster)
// - home.hero.imageAlt (TEXT; empty = decorative atmosphere)
// - home.hero.videoUrl (URL; direct .mp4/.webm file only — owner-approved
//   override of REQ-005's "no auto-playing video": muted, looped,
//   plays-inline, and never rendered for prefers-reduced-motion visitors)
// With neither set, the section falls back to the ink gradient alone.
const imageUrl = computed(() => props.blocks['home.hero.imageUrl']?.value.trim() ?? '')
const imageAlt = computed(() => props.blocks['home.hero.imageAlt']?.value.trim() ?? '')
const videoUrl = computed(() => props.blocks['home.hero.videoUrl']?.value.trim() ?? '')

const videoSourceType = computed(() => {
  if (/\.webm([?#].*)?$/i.test(videoUrl.value)) return 'video/webm'
  if (/\.mp4([?#].*)?$/i.test(videoUrl.value)) return 'video/mp4'
  return ''
})

const prefersReducedMotion = ref(false)
const videoEl = ref<HTMLVideoElement | null>(null)
let visibilityObserver: IntersectionObserver | null = null
let motionQuery: MediaQueryList | null = null

function onMotionChange(event: MediaQueryListEvent) {
  prefersReducedMotion.value = event.matches
  if (event.matches) videoEl.value?.pause()
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = motionQuery.matches
  motionQuery.addEventListener('change', onMotionChange)

  // The template `muted` attribute alone does not reliably set the muted
  // IDL property after hydration, and Chrome then rejects play() under its
  // autoplay policy — set it imperatively before every play attempt.
  const video = videoEl.value
  if (video) {
    video.muted = true
    video.defaultMuted = true
    // Hero is at the top of the page on load — start playback immediately;
    // the observer below pauses it once scrolled out of view.
    void video.play().catch(() => {})
  }

  // Only play the background video while the hero is on screen.
  if (video && 'IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry || prefersReducedMotion.value) return
        if (entry.isIntersecting) {
          video.muted = true
          void video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.05 },
    )
    visibilityObserver.observe(video)
  }
})

onBeforeUnmount(() => {
  motionQuery?.removeEventListener('change', onMotionChange)
  visibilityObserver?.disconnect()
})
</script>

<template>
  <section class="relative w-full overflow-hidden bg-ink-950 flex items-center min-h-[100svh]">
    <!-- Layer stack (bottom → top): fallback gradient (only when NO media
         is configured) → background image → background video → darkening
         overlay → content. The fallback must never render above the video:
         previously it sat after <video> in the DOM, so with imageUrl empty
         its opaque gradient completely covered video-only heroes. -->
    <div
      v-if="!imageUrl && !videoSourceType"
      class="absolute inset-0 bg-[linear-gradient(135deg,_var(--color-ink-950)_0%,_var(--color-ink-800)_50%,_var(--color-ink-950)_100%)]"
      aria-hidden="true"
    />
    <!-- Background image (atmosphere only — never labelled as client work) -->
    <NuxtImg
      v-if="imageUrl"
      :src="imageUrl"
      :alt="imageAlt"
      width="1920"
      height="1080"
      fetchpriority="high"
      class="absolute inset-0 h-full w-full object-cover"
    />
    <!-- Background video (optional, muted; poster = hero image above) -->
    <video
      v-if="videoSourceType && !prefersReducedMotion"
      ref="videoEl"
      class="absolute inset-0 z-[1] h-full w-full object-cover"
      autoplay
      muted
      loop
      playsinline
      preload="auto"
      :poster="imageUrl || undefined"
      aria-hidden="true"
      tabindex="-1"
    >
      <source :src="videoUrl" :type="videoSourceType">
    </video>
    <!-- Dark gradient overlay: keeps ivory text AA-readable over any media
         and blends the transparent header into the hero at scroll-top. -->
    <div
      class="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(to_bottom,_rgba(8,8,8,0.72)_0%,_rgba(8,8,8,0.45)_38%,_rgba(8,8,8,0.82)_100%)]"
      aria-hidden="true"
    />

    <div class="relative z-10 container mx-auto px-5 md:px-8 py-24 pt-40 pb-32 md:py-32 md:pt-44">
      <div class="max-w-3xl mx-auto text-center">
        <EyebrowLabel tone="dark">{{ eyebrow }}</EyebrowLabel>
        <GoldRule class="mx-auto mt-6 w-16" />
        <SectionHeading
          as="h1"
          tone="dark"
          class="mt-6 mb-4"
          :style="{ fontSize: 'clamp(2.75rem, 7vw, 5.25rem)', lineHeight: '1.02' }"
        >
          <template v-if="taglineLead">{{ taglineLead }}<br></template>
          <em class="bg-gold-gradient bg-clip-text italic text-transparent">{{ taglineAccent }}</em>
        </SectionHeading>
        <p v-if="subheading" class="mt-6 text-lg md:text-xl text-ivory-100 leading-relaxed font-sans">
          {{ subheading }}
        </p>
        <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <BaseButton as="a" href="/enquire" variant="primary" size="lg">
            {{ primaryCta }}
          </BaseButton>
          <BaseButton as="a" href="/services" variant="secondary" tone="dark" size="lg">
            {{ secondaryCta }}
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Transparent marquee overlaying the bottom of the hero media.
         Temporarily disabled by owner (2026-12-12) — uncomment to re-enable:
    <ServicesMarquee />
    -->
  </section>
</template>
