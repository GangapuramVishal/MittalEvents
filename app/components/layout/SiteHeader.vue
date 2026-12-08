<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { Menu, X, Star } from '@lucide/vue'
import { NAV_ITEMS } from '#shared/constants/navigation'

const scrolled = ref(false)
const menuOpen = ref(false)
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

watch(menuOpen, (open) => {
  const body = document.body
  if (open) {
    previousOverflow = body.style.overflow
    body.style.overflow = 'hidden'
  } else {
    body.style.overflow = previousOverflow
  }
})

function closeMenu() {
  menuOpen.value = false
}

const headerClasses = computed(() =>
  scrolled.value
    ? 'fixed top-0 left-0 right-0 z-40 bg-ink-900/95 backdrop-blur-sm border-b border-white/10 transition-colors duration-300'
    : 'fixed top-0 left-0 right-0 z-40 bg-transparent transition-colors duration-300'
)

const wordmarkClasses = computed(() =>
  scrolled.value
    ? 'text-ink-900 hover:text-ink-900'
    : 'text-ivory-100 hover:text-ivory-100'
)

const labelClasses = computed(() =>
  scrolled.value
    ? 'text-ink-600 hover:text-gold-600'
    : 'text-ivory-100 hover:text-gold-300'
)

const smallLabelClasses = computed(() =>
  scrolled.value ? 'text-gold-600' : 'text-gold-300'
)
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
        <!-- Logo: typographic wordmark (CSS). JPG black-background logo never goes on ivory. -->
        <NuxtLink
          to="/"
          class="flex items-center gap-2"
          aria-label="Mittal Events — home"
        >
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
          <svg
            class="h-3 w-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            :class="scrolled ? 'text-gold-500' : 'text-white'"
          >
            <path
              class="stroke-current stroke-[2] stroke-linecap-round stroke-linejoin-round"
              d="m12 2 1.41 2.828M12 12l1.41-2.828M12 22l-1.41-2.828M2 12l2.828-1.41M22 12l-2.828 1.41M10.172 5.657l-2.828 2.828M13.828 5.657l2.828-2.828M10.172 18.343l-2.828-2.828M13.828 18.343l2.828 2.828"
            ></path>
          </svg>
        </NuxtLink>

        <!-- Desktop navigation -->
        <nav class="hidden md:flex items-center gap-8">
          <ul class="flex items-center gap-8">
            <li v-for="item in NAV_ITEMS" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="text-sm font-medium font-sans"
                :class="labelClasses"
                @click="closeMenu"
                aria-current="page"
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
          class="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[2px] border border-transparent hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          @click="menuOpen = true"
          :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
        >
          <Menu class="h-5 w-5" :class="scrolled ? 'text-ink-900' : 'text-ivory-100'" />
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <div
      v-if="menuOpen"
      class="fixed inset-y-0 left-0 z-50 w-full md:hidden bg-ink-950/95 backdrop-blur-md border-r border-white/10 transform transition-transform duration-300 translate-x-0"
    >
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span class="font-display text-xl font-bold">MITTAL<span class="font-sans text-xs tracking-widest"> EVENTS</span></span>
        <button
          @click="closeMenu"
          class="inline-flex items-center justify-center w-9 h-9 rounded-[2px] border border-white/10 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          aria-label="Close menu"
        >
          <X class="h-5 w-5 text-ivory-100" />
        </button>
      </div>
      <nav class="px-5 py-6 space-y-1">
        <ul>
          <li v-for="item in NAV_ITEMS" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="block px-4 py-3 rounded-[2px] text-sm font-medium font-sans text-ivory-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              @click="closeMenu"
            >
              {{ item.label }}
            </NuxtLink>
          </li>
          <li v-if="user">
            <NuxtLink
              to="/admin"
              class="block px-4 py-3 rounded-[2px] text-sm font-medium font-sans text-gold-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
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