<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CapabilitySummary, ContentBlockMap } from '#shared/types'
import EyebrowLabel from '~/components/ui/EyebrowLabel.vue'
import SectionHeading from '~/components/ui/SectionHeading.vue'
import { resolveIcon } from '~/components/home/iconMap'

interface Props {
  capabilities: CapabilitySummary[]
  blocks: ContentBlockMap
}

const props = defineProps<Props>()

const eyebrow = computed(() => props.blocks['home.capabilities.eyebrow']?.value ?? 'What We Offer')
const heading = computed(() => props.blocks['home.capabilities.heading']?.value ?? 'Our Capabilities')

const ROTATE_EVERY_MS = 4500
const RING_RADIUS = 36

const count = computed(() => props.capabilities.length)
const active = ref(0)
const current = computed(() => props.capabilities[active.value] ?? null)
const counter = computed(() => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(active.value + 1)} / ${pad(count.value)}`
})

const nodes = computed(() =>
  props.capabilities.map((cap, i, all) => {
    const angle = ((-90 + (360 / all.length) * i) * Math.PI) / 180
    return {
      cap,
      i,
      x: Number((50 + RING_RADIUS * Math.cos(angle)).toFixed(2)),
      y: Number((50 + RING_RADIUS * Math.sin(angle)).toFixed(2)),
    }
  }),
)

watch(count, (n) => {
  if (active.value >= n) active.value = 0
})

const root = ref<HTMLElement | null>(null)
const interacting = ref(false)
const inView = ref(false)
const reducedMotion = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
let observer: IntersectionObserver | null = null

function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}

function startTimer() {
  stopTimer()
  if (reducedMotion.value || count.value < 2) return
  timer = setInterval(() => {
    if (interacting.value || !inView.value) return
    active.value = (active.value + 1) % count.value
  }, ROTATE_EVERY_MS)
}

function select(i: number) {
  active.value = i
  startTimer()
}

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (root.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      inView.value = entry?.isIntersecting ?? false
    })
    observer.observe(root.value)
  } else {
    inView.value = true
  }
  startTimer()
})

onBeforeUnmount(() => {
  stopTimer()
  observer?.disconnect()
})
</script>

<template>
  <section
    v-if="count > 0"
    ref="root"
    class="relative overflow-hidden bg-ink-950 py-12 md:py-16"
    aria-labelledby="capabilities-heading"
    @mouseenter="interacting = true"
    @mouseleave="interacting = false"
    @focusin="interacting = true"
    @focusout="interacting = false"
  >
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,_rgba(201,162,75,0.14)_0%,_transparent_60%)]"
      aria-hidden="true"
    />

    <div class="container relative mx-auto max-w-[1240px] px-5 md:px-8">
      <div class="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <!-- Heading -->
        <div class="lg:col-start-1 lg:row-start-1 lg:self-end">
          <EyebrowLabel tone="dark">{{ eyebrow }}</EyebrowLabel>
          <SectionHeading id="capabilities-heading" tone="dark" class="mt-4 text-3xl md:text-5xl">
            {{ heading }}
          </SectionHeading>
        </div>

        <!-- Orbit wheel -->
        <div class="orbit-wheel relative mx-auto aspect-square w-full max-w-[34rem] lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div class="orbit-spin absolute inset-0">
            <svg class="absolute inset-0 h-full w-full" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" :r="RING_RADIUS" class="stroke-gold-500/30" stroke-width="1" stroke-dasharray="3 5" vector-effect="non-scaling-stroke" />
              <circle cx="50" cy="50" r="49" class="stroke-gold-500/15" stroke-width="1" stroke-dasharray="2 7" vector-effect="non-scaling-stroke" />
              <circle cx="50" cy="50" r="24" class="stroke-gold-500/20" stroke-width="1" stroke-dasharray="2 6" vector-effect="non-scaling-stroke" />
              <line
                v-for="n in nodes"
                :key="n.cap.id"
                x1="50"
                y1="50"
                :x2="n.x"
                :y2="n.y"
                stroke-width="1"
                vector-effect="non-scaling-stroke"
                class="transition-all duration-700"
                :class="n.i === active ? 'stroke-gold-400' : 'stroke-ink-600'"
              />
            </svg>

            <div
              v-for="n in nodes"
              :key="n.cap.id"
              class="absolute flex h-0 w-0 items-center justify-center"
              :style="{ left: `${n.x}%`, top: `${n.y}%` }"
            >
              <div class="orbit-counter shrink-0">
                <button
                  type="button"
                  class="flex h-11 min-w-11 items-center justify-center gap-2 rounded-[2px] border px-0 text-sm font-medium transition-all duration-700 ease-[var(--ease-luxe)] md:px-4"
                  :class="
                    n.i === active
                      ? 'bg-gold-gradient border-gold-300 text-ink-900 scale-110'
                      : 'border-ink-600 bg-ink-800 text-ivory-100 hover:border-gold-500'
                  "
                  :aria-pressed="n.i === active"
                  @click="select(n.i)"
                >
                  <component :is="resolveIcon(n.cap.icon)" class="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span class="sr-only md:not-sr-only md:max-w-[9rem] md:truncate">{{ n.cap.title }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Hub -->
          <div class="pointer-events-none absolute inset-0 m-auto h-[28%] w-[28%]">
            <span class="orbit-pulse absolute inset-0 rounded-full border border-gold-400" aria-hidden="true" />
            <div
              class="bg-gold-gradient absolute inset-0 flex flex-col items-center justify-center rounded-full text-ink-900 shadow-[0_0_60px_rgba(201,162,75,0.35)]"
            >
              <Transition name="hub-swap" mode="out-in">
                <component
                  :is="resolveIcon(current?.icon)"
                  :key="active"
                  class="h-7 w-7 md:h-10 md:w-10"
                  aria-hidden="true"
                />
              </Transition>
              <span class="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.2em] md:text-xs">
                {{ count }} {{ count === 1 ? 'Service' : 'Services' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Active capability -->
        <div class="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div
            v-if="current"
            class="rounded-[2px] border border-ink-600 bg-ink-900/70 p-6 backdrop-blur-sm md:p-8"
            aria-live="polite"
          >
            <p class="text-xs font-medium tracking-[0.2em] text-gold-300 tabular-nums">{{ counter }}</p>
            <Transition name="cap-swap" mode="out-in">
              <div :key="current.id">
                <h3 class="mt-4 font-display text-2xl font-medium leading-snug text-ivory-100 md:text-4xl">
                  {{ current.title }}
                </h3>
                <p class="mt-3 text-sm leading-relaxed text-stone-400 md:text-base">
                  {{ current.description }}
                </p>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.orbit-spin {
  animation: orbit-rotate 90s linear infinite;
}
.orbit-counter {
  animation: orbit-rotate 90s linear infinite reverse;
}
.orbit-wheel:hover .orbit-spin,
.orbit-wheel:hover .orbit-counter,
.orbit-wheel:focus-within .orbit-spin,
.orbit-wheel:focus-within .orbit-counter {
  animation-play-state: paused;
}
.orbit-pulse {
  animation: orbit-pulse 3.2s var(--ease-luxe) infinite;
}

@keyframes orbit-rotate {
  to { transform: rotate(360deg); }
}
@keyframes orbit-pulse {
  from { transform: scale(1); opacity: 0.6; }
  to { transform: scale(1.5); opacity: 0; }
}

.cap-swap-enter-active,
.cap-swap-leave-active {
  transition: opacity 400ms var(--ease-luxe), transform 400ms var(--ease-luxe);
}
.cap-swap-enter-from {
  opacity: 0;
  transform: translateY(16px);
}
.cap-swap-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.hub-swap-enter-active,
.hub-swap-leave-active {
  transition: opacity 250ms var(--ease-luxe);
}
.hub-swap-enter-from,
.hub-swap-leave-to {
  opacity: 0;
}
</style>
