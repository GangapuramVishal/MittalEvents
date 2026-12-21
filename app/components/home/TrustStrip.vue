<script setup lang="ts">
import { computed } from 'vue'
import GoldRule from '~/components/ui/GoldRule.vue'

interface Props {
  blocks: import('#shared/types').ContentBlockMap
}

const props = defineProps<Props>()

const trustItems = computed(() => {
  const items = [
    props.blocks['home.trust.1']?.value,
    props.blocks['home.trust.2']?.value,
    props.blocks['home.trust.3']?.value,
    props.blocks['home.trust.4']?.value,
  ]
  return items.filter((v): v is string => Boolean(v))
})
</script>

<template>
  <section v-if="trustItems.length > 0" class="py-12 md:py-16 border-t border-ivory-200" aria-label="Trust strip">
    <div class="container mx-auto px-5 md:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-y-8 gap-x-6">
        <div v-for="(item, i) in trustItems" :key="i" class="text-center">
          <GoldRule class="mx-auto mb-3" />
          <p class="text-stone-600 text-sm leading-relaxed">{{ item }}</p>
        </div>
      </div>
    </div>
  </section>
</template>