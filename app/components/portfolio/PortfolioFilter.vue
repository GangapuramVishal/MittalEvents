<script setup lang="ts">
import { computed } from 'vue'
import type { PortfolioServiceSummary } from '#shared/types'

interface Props {
  selected: string | null
  services: PortfolioServiceSummary[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'select', service: string | null): void
}>()

function isActive(service: string | null) {
  return props.selected === service
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter portfolio by service">
    <button
      type="button"
      :class="[
        'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border px-3 py-1.5 text-sm font-medium font-sans transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2',
        isActive(null)
          ? 'bg-gold-gradient text-ink-900 border-gold-300'
          : 'bg-transparent text-ink-800 border-ivory-200 hover:border-gold-500 hover:text-gold-700',
      ]"
      :aria-pressed="isActive(null)"
      @click="emit('select', null)"
    >
      All
    </button>
    <button
      v-for="svc in props.services"
      :key="svc.id"
      :class="[
        'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border px-3 py-1.5 text-sm font-medium font-sans transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2',
        isActive(svc.slug)
          ? 'bg-gold-gradient text-ink-900 border-gold-300'
          : 'bg-transparent text-ink-800 border-ivory-200 hover:border-gold-500 hover:text-gold-700',
      ]"
      :aria-pressed="isActive(svc.slug)"
      @click="emit('select', svc.slug)"
    >
      {{ svc.name }}
    </button>
  </div>
</template>