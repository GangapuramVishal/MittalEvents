<script setup lang="ts">
import { computed } from 'vue'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'

interface Props {
  achievements: import('#shared/types').Achievement[]
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const hasAchievements = computed(() => props.achievements.length > 0)
const eyebrow = computed(() => props.blocks['home.achievements.eyebrow']?.value ?? 'Milestones')
const heading = computed(() => props.blocks['home.achievements.heading']?.value ?? 'Achievements')
</script>

<template>
  <section v-if="hasAchievements" class="py-12 md:py-16 bg-ink-950 border-y border-white/10">
    <div class="container mx-auto px-5 md:px-8">
      <div class="mb-12 text-center">
        <EyebrowLabel tone="dark">{{ eyebrow }}</EyebrowLabel>
        <SectionHeading tone="dark" class="mt-4">{{ heading }}</SectionHeading>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div v-for="ach in props.achievements" :key="ach.id" class="text-center">
          <GoldRule class="mx-auto mb-4" tone="dark" />
          <div class="font-display text-4xl md:text-5xl font-medium text-gold-300">
            {{ ach.value }}
            <span v-if="ach.suffix" class="font-sans text-sm font-normal">{{ ach.suffix }}</span>
          </div>
          <p class="mt-2 text-sm text-stone-400">{{ ach.label }}</p>
        </div>
      </div>
    </div>
  </section>
</template>