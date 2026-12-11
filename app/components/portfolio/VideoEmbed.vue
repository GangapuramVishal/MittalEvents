<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
  provider: 'youtube' | 'vimeo' | 'instagram'
  videoId: string
  poster?: string
  title?: string
}

const props = defineProps<Props>()

const isPlaying = ref(false)

const embedUrl = computed(() => {
  switch (props.provider) {
    case 'youtube':
      return `https://www.youtube-nocookie.com/embed/${props.videoId}?autoplay=1&rel=0`
    case 'vimeo':
      return `https://player.vimeo.com/video/${props.videoId}?autoplay=1`
    case 'instagram':
      return `https://www.instagram.com/p/${props.videoId}/embed/`
    default:
      return ''
  }
})

function play() {
  isPlaying.value = true
}
</script>

<template>
  <div class="relative aspect-[16/9] rounded-[2px] overflow-hidden bg-ivory-100">
    <!-- Poster / thumbnail -->
    <button
      v-if="!isPlaying"
      type="button"
      class="absolute inset-0 w-full h-full flex items-center justify-center p-4"
      @click="play"
      :aria-label="`Play video: ${props.title ?? props.videoId}`"
    >
      <NuxtImg
        v-if="props.poster"
        :src="props.poster"
        :alt="`${props.title ?? 'Video'} thumbnail`"
        format="webp"
        width="1280"
        height="720"
        class="w-full h-full object-cover"
      />
      <div v-else class="w-full h-full flex items-center justify-center bg-ivory-200">
        <svg class="h-12 w-12 text-stone-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>

      <!-- Play button overlay -->
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div class="flex h-16 w-16 items-center justify-center rounded-full bg-ink-950/80 backdrop-blur-sm text-ivory-100 transition-transform hover:scale-110">
          <svg class="h-8 w-8 ml-1" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
    </button>

    <!-- Embedded iframe (loaded on demand) -->
    <iframe
      v-else
      :src="embedUrl"
      title="Video player"
      class="absolute inset-0 w-full h-full"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    />
  </div>
</template>