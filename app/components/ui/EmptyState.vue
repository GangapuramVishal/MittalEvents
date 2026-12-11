<script setup lang="ts">
interface Props {
  title: string
  description?: string
  // Heading level is context-aware (REQ-022): pages whose first heading
  // is the page h1 pass "h2" so levels never skip; admin defaults stay h3.
  as?: 'h2' | 'h3' | 'h4' | 'p'
}

const props = withDefaults(defineProps<Props>(), { as: 'h3' })
</script>

<template>
  <div class="flex flex-col items-center justify-center px-4 py-16 text-center">
    <component :is="props.as" class="font-display text-xl text-ink-900">{{ props.title }}</component>
    <p v-if="props.description" class="mt-2 max-w-md text-sm text-stone-600">
      {{ props.description }}
    </p>
    <slot />
    <div v-if="$slots.actions" class="mt-6">
      <slot name="actions" />
    </div>
  </div>
</template>