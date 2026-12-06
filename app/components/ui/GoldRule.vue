<script setup lang="ts">
interface Props {
  tone?: 'light' | 'dark'
}

const props = defineProps<Props>()
</script>

<template>
  <div
    class="h-px w-full"
    :class="props.tone === 'dark' ? 'bg-white/10' : 'bg-ivory-200'"
  ></div>
</template>