<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'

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

const subheading = computed(() =>
  props.blocks['home.hero.subheading']?.value ?? 'We plan, curate and celebrate moments that last a lifetime.',
)

const primaryCta = computed(() =>
  props.blocks['home.hero.primaryCta']?.value ?? 'Plan Your Event',
)

const secondaryCta = computed(() =>
  props.blocks['home.hero.secondaryCta']?.value ?? 'Explore Services',
)
</script>

<template>
  <section class="relative w-full overflow-hidden py-24 md:py-32">
    <!-- Dark atmospheric gradient overlay (no fabricated client photography) -->
    <div class="absolute inset-0 bg-[linear-gradient(135deg,_var(--color-ink-950)_0%,_var(--color-ink-800)_50%,_var(--color-ink-950)_100%)]" aria-hidden="true" />

    <div class="relative container mx-auto px-5 md:px-8">
      <div class="max-w-3xl mx-auto text-center">
        <EyebrowLabel tone="dark">{{ eyebrow }}</EyebrowLabel>
        <SectionHeading
          as="h1"
          class="mt-6 mb-4 text-ivory-100"
          :style="{ fontSize: 'clamp(2.75rem, 7vw, 5.25rem)', lineHeight: '1.02' }"
        >
          {{ tagline }}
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
  </section>
</template>