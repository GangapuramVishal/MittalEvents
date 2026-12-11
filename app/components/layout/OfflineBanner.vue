<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const offline = ref(false)

function updateOfflineState(): void {
  offline.value = typeof navigator !== 'undefined' && !navigator.onLine
}

onMounted(() => {
  updateOfflineState()
  window.addEventListener('online', updateOfflineState)
  window.addEventListener('offline', updateOfflineState)
})

onUnmounted(() => {
  window.removeEventListener('online', updateOfflineState)
  window.removeEventListener('offline', updateOfflineState)
})
</script>

<template>
  <!-- Fixed pill above the WhatsApp float; hides itself on reconnect. -->
  <div
    v-if="offline"
    role="status"
    class="fixed bottom-24 inset-x-4 z-[60] mx-auto w-max max-w-[calc(100vw-2rem)] rounded-[2px] border border-gold-500/40 bg-ink-900 px-4 py-2 text-center font-sans text-sm text-ivory-100 shadow-lg"
  >
    You are offline. Some actions may not complete until you reconnect.
  </div>
</template>
