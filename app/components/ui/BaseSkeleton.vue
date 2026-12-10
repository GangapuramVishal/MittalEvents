<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'circle' | 'rect' | 'text' | 'heading' | 'card' | 'square'
  lines?: number
  width?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'rect',
  lines: 1,
  width: '100%',
})

const baseClass = 'animate-pulse bg-ivory-100 rounded-[2px]'

const skeletonClass = computed(() => {
  if (props.variant === 'circle') {
    return `${baseClass} h-12 w-12 rounded-full`
  }
  if (props.variant === 'text') {
    const lineH = 'h-6'
    const lines = Math.max(1, (props.lines ?? 1))
    return `${baseClass} w-full ${lineH} ${lineH} repeat(${lines}fr)`
  }
  if (props.variant === 'heading') {
    return `${baseClass} h-16 w-full my-3`
  }
  if (props.variant === 'card') {
    return `${baseClass} w-full aspect-[4/5]`
  }
  if (props.variant === 'square') {
    return `${baseClass} w-full aspect-square`
  }
  // default rect
  return `${baseClass} h-8 w-full my-2`
})
</script>

<template>
  <div :class="skeletonClass" :style="{ width: props.width }"></div>
</template>