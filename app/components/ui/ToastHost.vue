<script setup lang="ts">
import BaseToast from '~/components/ui/BaseToast.vue'
import { useToast } from '~/composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <!-- Top-right stack (REQ-021); rendered in both public and admin layouts. -->
  <div class="pointer-events-none fixed top-4 right-4 z-[70] flex flex-col items-end gap-2">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="pointer-events-auto">
        <BaseToast
          :variant="toast.variant"
          :title="toast.title"
          :description="toast.description"
          @close="dismiss(toast.id)"
        />
      </div>
    </TransitionGroup>
  </div>
</template>

<style>
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
