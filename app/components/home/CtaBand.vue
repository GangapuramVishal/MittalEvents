<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { buildWhatsAppUrl, resolveWhatsAppNumber } from '~~/server/utils/whatsapp'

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

const whatsappHref = computed(() =>
  buildWhatsAppUrl(
    resolveWhatsAppNumber(props.settings),
    props.settings?.whatsappDefaultMessage ?? '',
  ),
)
</script>

<template>
  <section class="py-12 md:py-16">
    <div class="container mx-auto px-5 md:px-8">
      <div class="relative rounded-[2px] border border-gold-600 bg-ink-950 px-6 py-16 md:px-16 md:py-20 text-center overflow-hidden">
        <!-- Atmosphere art, not client work (content integrity §5.3).
             ink-950 stays as the base layer, so the band still reads
             correctly if the file is missing. -->
        <NuxtImg
          src="/images/cta-band.jpg"
          alt=""
          aria-hidden="true"
          format="webp"
          quality="70"
          width="1600"
          height="1240"
          sizes="sm:640px md:1024px lg:1280px xl:1600px"
          loading="lazy"
          class="absolute inset-0 h-full w-full object-cover object-[50%_40%] opacity-70"
        />
        <!-- Scrim: keeps ivory heading + gold/WhatsApp buttons above 4.5:1
             over the brightest bulbs in the photograph. -->
        <div class="absolute inset-0 bg-ink-950/75" aria-hidden="true" />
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