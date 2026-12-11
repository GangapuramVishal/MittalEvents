<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'ghost' | 'whatsapp'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  type?: 'button' | 'submit' | 'reset'
  as?: 'button' | 'a'
  href?: string
  // 'dark' adapts the secondary (outline) variant for ink backgrounds
  // (hero CTA): gold-700 outline text is 4.69:1 on ivory but only
  // ~3.5:1 on ink-950, while gold-300 is 12.23:1 there (REQ-022).
  tone?: 'light' | 'dark'
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center rounded-[2px] border border-transparent ' +
    'focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2 ' +
    'transition-colors duration-300 disabled:opacity-50 disabled:pointer-events-none ' +
    'min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium font-sans'

  const variants: Record<string, string> = {
    primary:
      'bg-gold-gradient text-ink-900 border-gold-300 hover:brightness-110 ' +
      'active:translate-y-[1px]',
    secondary:
      'bg-transparent border-gold-700 text-gold-700 hover:bg-gold-50/50 ' +
      'hover:border-gold-500 hover:text-gold-800',
    ghost:
      'bg-transparent border-transparent text-ink-800 hover:text-gold-700 ' +
      'hover:letter-spacing-[0.02em]',
    whatsapp:
      'bg-whatsapp text-ink-900 border-transparent hover:brightness-110 active:translate-y-[1px]',
  }

  const sizes: Record<string, string> = {
    sm: 'min-h-[44px] min-w-[44px] px-3 py-1.5 text-xs',
    md: 'min-h-[44px] min-w-[44px] px-4 py-2 text-sm',
    lg: 'min-h-[52px] min-w-[52px] px-6 py-2.5 text-base',
  }

  const variantClass =
    props.variant === 'secondary' && props.tone === 'dark'
      ? 'bg-transparent border-gold-300 text-gold-300 hover:bg-white/10 hover:border-gold-200 hover:text-gold-200'
      : variants[props.variant ?? 'primary']

  return `${base} ${variantClass} ${sizes[props.size ?? 'md']}`
})
</script>

<template>
  <component
    :is="props.as || 'button'"
    :type="props.type"
    :href="props.href"
    :class="classes"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading"
    @click="emit('click', $event)"
  >
    <span v-if="props.loading" class="flex items-center gap-2">
      <svg
        class="animate-spin h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <span>Loading…</span>
    </span>
    <span v-else class="flex items-center gap-2">
      <slot />
    </span>
  </component>
</template>