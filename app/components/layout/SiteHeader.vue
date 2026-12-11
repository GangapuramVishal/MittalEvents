<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import { Menu, X, Star } from '@lucide/vue'
import { NAV_ITEMS } from '#shared/constants/navigation'
import BaseButton from '~/components/ui/BaseButton.vue'

const scrolled = ref(false)
const menuOpen = ref(false)
const menuToggle = ref<HTMLButtonElement | null>(null)
const drawerClose = ref<HTMLButtonElement | null>(null)
let previousOverflow = ''

// Session-driven admin affordances (REQ-013): the Admin link shows only
// with a valid session; authNotice is set by the admin middleware when an
// authenticated non-admin is bounced home.
const user = useSupabaseUser()
const authNotice = useState<string | null>('auth-notice', () => null)

function onScroll() {
  scrolled.value = window.scrollY > 0
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

watch(menuOpen, async (open) => {
  const body = document.body
  if (open) {
    previousOverflow = body.style.overflow
    body.style.overflow = 'hidden'
    document.addEventListener('keydown', onDrawerKeydown)
    await nextTick()
    drawerClose.value?.focus()
  } else {
    body.style.overflow = previousOverflow
    document.removeEventListener('keydown', onDrawerKeydown)
    menuToggle.value?.focus()
  }
})

function onDrawerKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu()
  }
}

function closeMenu() {
  menuOpen.value = false
}

// Solid ink bar at every scroll position (REQ-022 contrast audit).
// REQ-004 specified transparent-at-top, but ivory wordmark/nav text is
// invisible over the light page tops (services, portfolio, legal) when
// transparent, and ink text was invisible on the ink bar when scrolled.
// The solid bar keeps >=4.5:1 header text on every page; over the dark
// home/about heroes it blends into the hero gradient.
const headerClasses = computed(
  () =>
    'fixed top-0 left-0 right-0 z-40 bg-ink-900/95 backdrop-blur-sm border-b border-white/10 transition-colors duration-300',
)

// The bar is ink-900/95 once scrolled and transparent over the dark
// hero at rest — ivory/gold-300 read correctly on both (REQ-022:
// the previous ink-900/ink-600 scrolled branch was dark-on-dark).
const wordmarkClasses = computed(() => 'text-ivory-100 hover:text-ivory-100')

const labelClasses = computed(() => 'text-ivory-100 hover:text-gold-300')

const smallLabelClasses = computed(() => 'text-gold-300')
</script>

<template>
  <header :class="headerClasses">
    <div v-if="authNotice" class="border-b border-gold-600/40 bg-ink-900">
      <div class="container mx-auto flex items-center justify-between gap-4 px-5 py-1 md:px-8">
        <p class="text-sm text-ivory-100">{{ authNotice }}</p>
        <button
          type="button"
          aria-label="Dismiss notification"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2 hover:bg-white/10"
          @click="authNotice = null"
        >
          <X class="h-4 w-4 text-ivory-100" />
        </button>
      </div>
    </div>
    <div class="container mx-auto px-5 md:px-8">
      <div class="flex items-center justify-between py-4 md:py-5">
        <!-- Logo: transparent gold mark + typographic MITTAL EVENTS wordmark -->
        <NuxtLink
          to="/"
          class="flex min-h-[44px] items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          aria-label="MITTAL EVENTS, home"
        >
          <NuxtImg
            src="/logo-mark.png"
            width="48"
            height="48"
            alt=""
            aria-hidden="true"
            class="h-12 w-12 shrink-0"
          />
          <div class="font-display text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-none"
            :class="wordmarkClasses"
          >
            MITTAL
          </div>
          <div class="flex flex-col items-start gap-0">
            <span
              class="font-sans text-xs tracking-[0.3em] uppercase leading-none"
              :class="smallLabelClasses"
            >
              EVENTS
            </span>
            <span class="h-px mt-[3px] ml-1 w-3" :class="scrolled ? 'bg-gold-500' : 'bg-white'" />
          </div>
        </NuxtLink>

        <!-- Desktop navigation -->
        <nav class="hidden md:flex items-center gap-8">
          <ul class="flex items-center gap-8">
            <li v-for="item in NAV_ITEMS" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="inline-flex min-h-[44px] items-center text-sm font-medium font-sans"
                :class="labelClasses"
                @click="closeMenu"
                exact-active-class="text-gold-500"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="hidden md:flex items-center gap-4">
          <ClientOnly>
            <NuxtLink
              v-if="user"
              to="/admin"
              class="text-sm font-medium font-sans"
              :class="labelClasses"
            >
              Admin
            </NuxtLink>
          </ClientOnly>
          <BaseButton as="a" href="/enquire" variant="primary">Enquire</BaseButton>
        </div>

        <!-- Mobile hamburger -->
        <button
          ref="menuToggle"
          class="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-transparent hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          @click="menuOpen = true"
          aria-label="Open menu"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          aria-controls="mobile-nav-drawer"
        >
          <Menu class="h-5 w-5 text-ivory-100" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <div
      v-if="menuOpen"
      id="mobile-nav-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      class="fixed inset-y-0 left-0 z-50 w-full md:hidden bg-ink-950/95 backdrop-blur-md border-r border-white/10"
    >
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span class="flex items-center gap-3">
          <NuxtImg src="/logo-mark.png" width="44" height="44" alt="" aria-hidden="true" class="h-11 w-11 shrink-0" />
          <span class="font-display text-xl font-bold text-ivory-100">MITTAL<span class="font-sans text-xs tracking-widest"> EVENTS</span></span>
        </span>
        <button
          ref="drawerClose"
          type="button"
          @click="closeMenu"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-white/10 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          aria-label="Close menu"
        >
          <X class="h-5 w-5 text-ivory-100" aria-hidden="true" />
        </button>
      </div>
      <nav class="px-5 py-6 space-y-1">
        <ul>
          <li v-for="item in NAV_ITEMS" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="flex min-h-[44px] items-center px-4 py-3 rounded-[2px] text-sm font-medium font-sans text-ivory-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              @click="closeMenu"
            >
              {{ item.label }}
            </NuxtLink>
          </li>
          <li v-if="user">
            <NuxtLink
              to="/admin"
              class="flex min-h-[44px] items-center px-4 py-3 rounded-[2px] text-sm font-medium font-sans text-gold-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              @click="closeMenu"
            >
              Admin
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>