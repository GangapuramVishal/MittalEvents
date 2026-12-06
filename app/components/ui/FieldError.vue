<script setup lang="ts">
interface Props {
  message?: string
}

const props = defineProps<Props>()
</script>

<template>
  <p v-if="props.message" class="mt-1.5 text-xs text-danger font-sans">
    {{ props.message }}
  </p>
</template>