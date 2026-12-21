<script setup lang="ts">
import { computed } from 'vue'
import { useContent } from '~/composables/useContent'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import GoldRule from '~/components/ui/GoldRule.vue'
import { useSeo } from '~/composables/useSeo'

definePageMeta({ pageBackdrop: true })

const { blocks } = useContent()

const title = computed(() =>
  blocks.value['legal.privacy.title']?.value ?? 'Privacy Policy',
)
const body = computed(() =>
  blocks.value['legal.privacy.body']?.value ?? '',
)

// REQ-019: title from the legal content block; description is plain text
// derived from the body when present (useSeo/settings fallback otherwise).
useSeo({
  title,
  description: computed(() => {
    const text = body.value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    if (!text) return undefined
    return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text
  }),
  path: '/privacy',
})
</script>

<template>
  <section class="pt-28 pb-12 md:pt-36 md:pb-16">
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
