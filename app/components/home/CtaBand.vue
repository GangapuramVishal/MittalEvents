<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'

interface Props {
  settings: import('#shared/types').SiteSetting | null
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const heading = computed(() =>
  props.blocks['home.cta.heading']?.value ?? "Let's plan something extraordinary",
)
const primaryCta = computed(() =>
  props.blocks['home.cta.primaryCta']?.value ?? 'Plan Your Event',
)

const whatsappHref = computed(() => {
  const digits = (props.settings?.whatsappNumbers?.[0]?.number || '').replace(/\D/g, '')
  if (!digits) return ''
  const message =
    props.settings?.whatsappDefaultMessage || "Hi Mittal Events, I'd like to plan an event."
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
})
</script>

<template>
  <section class="py-24 md:py-32">
    <div class="container mx-auto px-5 md:px-8">
      <div class="relative rounded-[2px] border border-gold-600 bg-ink-950 px-6 py-16 md:px-16 md:py-20 text-center overflow-hidden">
        <div class="absolute inset-0 bg-[linear-gradient(135deg,_transparent_0%,_rgba(201,162,75,0.08)_50%,_transparent_100%)]" aria-hidden="true" />
        <div class="relative">
          <SectionHeading tone="dark" class="mx-auto max-w-2xl">
            {{ heading }}
          </SectionHeading>
          <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <BaseButton as="a" href="/enquire" variant="primary" size="lg">
              {{ primaryCta }}
            </BaseButton>
            <BaseButton
              v-if="whatsappHref"
              as="a"
              :href="whatsappHref"
              variant="whatsapp"
              size="lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>