<script setup lang="ts">
interface Props {
  title: string
  description?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div class="flex flex-col items-center justify-center px-4 py-16 text-center">
    <h3 class="font-display text-xl text-ink-900">{{ props.title }}</h3>
    <p v-if="props.description" class="mt-2 max-w-md text-sm text-stone-600">
      {{ props.description }}
    </p>
    <slot />
  </div>
</template>