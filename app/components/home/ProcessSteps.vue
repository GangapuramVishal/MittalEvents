<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'

interface Props {
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const stepLabels = computed(() => [
  props.blocks['home.process.step1.label']?.value ?? 'Enquire',
  props.blocks['home.process.step2.label']?.value ?? 'Consult',
  props.blocks['home.process.step3.label']?.value ?? 'Curate',
  props.blocks['home.process.step4.label']?.value ?? 'Celebrate',
])

const stepDescs = computed(() => [
  props.blocks['home.process.step1.desc']?.value ?? 'Tell us about your occasion.',
  props.blocks['home.process.step2.desc']?.value ?? 'We plan around your needs.',
  props.blocks['home.process.step3.desc']?.value ?? 'We bring it all together.',
  props.blocks['home.process.step4.desc']?.value ?? 'Your day, flawlessly.',
])

const stepCta = computed(() => props.blocks['home.process.cta']?.value ?? 'Start Planning')
const eyebrow = computed(() => props.blocks['home.process.eyebrow']?.value ?? 'Process')
const heading = computed(() => props.blocks['home.process.heading']?.value ?? 'How We Work')
</script>

<template>
  <section class="py-24 md:py-32">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel>{{ eyebrow }}</EyebrowLabel>
        <SectionHeading class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <!-- Steps with gold connector: Enquire -> Consult -> Curate -> Celebrate -->
      <div class="relative">
        <!-- Gold connector line behind the step circles (desktop only) -->
        <div
          class="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-px"
          style="background: linear-gradient(135deg, #E3C87E, #C9A24B 55%, #A8813A)"
          aria-hidden="true"
        ></div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-6">
          <div v-for="(label, i) in stepLabels" :key="i" class="flex flex-col items-center text-center">
            <div class="relative z-10 flex items-center justify-center w-12 h-12 rounded-full border border-gold-500 bg-ivory-50">
              <span class="font-display text-sm font-medium text-gold-700">{{ i + 1 }}</span>
            </div>
            <h3 class="mt-4 font-display text-lg font-medium text-ink-900">{{ label }}</h3>
            <p class="mt-2 text-sm text-stone-600">{{ stepDescs[i] }}</p>
          </div>
        </div>
      </div>

      <div class="mt-12 text-center">
        <BaseButton as="a" href="/enquire" variant="primary" size="lg">
          {{ stepCta }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>