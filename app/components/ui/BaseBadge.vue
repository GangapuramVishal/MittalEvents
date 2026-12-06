<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'default' | 'gold' | 'success' | 'danger' | 'warning' | 'neutral'
}

const props = defineProps<Props>()

const classes = computed(() => {
  const base =
    'inline-flex items-center rounded-[2px] px-2 py-0.5 text-xs font-medium font-sans tracking-wide'

  const variants: Record<string, string> = {
    default: 'bg-ivory-100 text-ink-800 border border-ivory-200',
    gold: 'bg-gold-50 text-gold-800 border border-gold-200',
    success: 'bg-success/10 text-success border border-success/20',
    danger: 'bg-danger/10 text-danger border border-danger/20',
    warning: 'bg-warning/10 text-warning border border-warning/20',
    neutral: 'bg-stone-400/10 text-stone-600 border border-stone-400/20',
  }

  return `${base} ${variants[props.variant ?? 'default']}`
})
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>