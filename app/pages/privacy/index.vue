<script setup lang="ts">
import { computed } from 'vue'
import { useContent } from '~/composables/useContent'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'

const { blocks } = useContent()

const title = computed(() =>
  blocks.value['legal.privacy.title']?.value ?? 'Privacy Policy',
)
const body = computed(() =>
  blocks.value['legal.privacy.body']?.value ?? '',
)
</script>

<template>
  <section class="py-24 md:py-32">
    <div class="container mx-auto px-5 md:px-8">
      <div class="max-w-3xl mx-auto">
        <SectionHeading class="mb-8" :as="'h1'">
          {{ title }}
        </SectionHeading>
        <GoldRule class="mb-10" />
        <div class="text-stone-600 leading-relaxed" v-html="body" />
      </div>
    </div>
  </section>
</template>
