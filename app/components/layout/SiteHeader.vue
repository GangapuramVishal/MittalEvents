<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import { Menu, X } from '@lucide/vue'
import { NAV_ITEMS } from '#shared/constants/navigation'
import { buildWhatsAppUrl, resolveWhatsAppNumber } from '~~/server/utils/whatsapp'
import WhatsAppIcon from '~/components/ui/WhatsAppIcon.vue'
import InstagramIcon from '~/components/ui/InstagramIcon.vue'
import YoutubeIcon from '~/components/ui/YoutubeIcon.vue'

interface Props {
  settings: import('#shared/types').SiteSetting | null
}

const props = defineProps<Props>()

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
const route = useRoute()

function onScroll() {
  scrolled.value = window.scrollY > 24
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

// Header appearance (owner-approved redesign, 2026-12-12; supersedes the
// REQ-004 ink-bar treatment): pages with a dark hero opt in with
// `headerTheme: 'overlay'` page meta and get a transparent bar over the
// hero (ivory text); every other page — and every page once scrolled past
// 24px — uses the light ivory blurred bar (ink text), so header text keeps
// >= 4.5:1 contrast on both light page tops and dark heroes.
const isOverlayPage = computed(() => route.meta.headerTheme === 'overlay')
const isLightBar = computed(() => !isOverlayPage.value || scrolled.value)

const headerClasses = computed(() =>
  isLightBar.value
    ? 'fixed top-0 left-0 right-0 z-40 bg-ivory-50/90 backdrop-blur-md border-b border-ivory-200 transition-colors duration-300'
    : 'fixed top-0 left-0 right-0 z-40 bg-transparent border-b border-white/10 transition-colors duration-300',
)

const barPaddingClasses = computed(() =>
  isLightBar.value ? 'py-2 md:py-2.5' : 'py-3 md:py-4',
)

const socialLinkClasses = computed(() =>
  isLightBar.value
    ? 'text-ink-700 hover:text-gold-700'
    : 'text-ivory-100 hover:text-gold-300',
)

// The transparent gold mark has padding inside the PNG, so it is rendered
// large at rest (over the hero) and shrinks slightly in the light bar.
const logoMarkClasses = computed(() =>
  isLightBar.value
    ? 'h-11 w-11 md:h-14 md:w-14 shrink-0 transition-all duration-300'
    : 'h-14 w-14 md:h-[72px] md:w-[72px] shrink-0 transition-all duration-300',
)

const wordmarkClasses = computed(() =>
  isLightBar.value ? 'text-ink-900' : 'text-ivory-100',
)

const smallLabelClasses = computed(() =>
  isLightBar.value ? 'text-gold-700' : 'text-gold-300',
)

function navLinkClasses(to: string) {
  const active = route.path === to
  if (isLightBar.value) {
    return active
      ? 'text-gold-700 font-semibold'
      : 'text-ink-800 hover:text-gold-700'
  }
  return active ? 'text-gold-300 font-semibold' : 'text-ivory-100 hover:text-gold-300'
}

const menuButtonClasses = computed(() =>
  isLightBar.value
    ? 'text-ink-800 hover:bg-ink-900/5'
    : 'text-ivory-100 hover:bg-white/10',
)

// Socials come from site_settings (Admin → Settings) — never hardcoded.
// Each icon renders only when its setting is present. WhatsApp uses the
// primary configured number + the configured default message.
const instagramUrl = computed(() => props.settings?.instagramUrl?.trim() ?? '')
const youtubeUrl = computed(() => props.settings?.youtubeUrl?.trim() ?? '')
const whatsappHref = computed(() =>
  buildWhatsAppUrl(
    resolveWhatsAppNumber(props.settings),
    props.settings?.whatsappDefaultMessage ?? '',
  ),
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
    <!-- Wider than the 1240px page container so the logo sits toward the
         viewport edge (reference-style header); content below keeps its
         own centered column. To nudge further, adjust max-w / px here. -->
    <div class="mx-auto w-full max-w-[1800px] px-4 md:px-6">
      <div
        class="flex items-center justify-between gap-4 transition-[padding] duration-300"
        :class="barPaddingClasses"
      >
        <!-- Logo: transparent gold mark + typographic MITTAL EVENTS wordmark.
             The mark PNG has internal padding, hence the large render size. -->
        <NuxtLink
          to="/"
          class="flex min-h-[44px] items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          aria-label="MITTAL EVENTS, home"
        >
          <NuxtImg
            src="/logo-mark.png"
            width="72"
            height="72"
            alt=""
            aria-hidden="true"
            :class="logoMarkClasses"
          />
          <div
            class="-ml-2 md:-ml-3 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-none transition-colors duration-300"
            :class="wordmarkClasses"
          >
            MITTAL
          </div>
          <div class="flex flex-col items-start gap-0">
            <span
              class="font-sans text-xs tracking-[0.3em] uppercase leading-none transition-colors duration-300"
              :class="smallLabelClasses"
            >
              EVENTS
            </span>
            <span class="h-px mt-[3px] ml-1 w-3 bg-gold-500" />
          </div>
        </NuxtLink>

        <!-- Desktop navigation (Enquire lives here; there is deliberately
             no second Enquire button — owner decision, 2026-12-12) -->
        <nav class="hidden md:flex items-center" aria-label="Primary">
          <ul class="flex items-center gap-7">
            <li v-for="item in NAV_ITEMS" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="inline-flex min-h-[44px] items-center text-[13px] font-medium font-sans tracking-[0.04em] transition-colors duration-300"
                :class="navLinkClasses(item.to)"
                @click="closeMenu"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- Right side: session Admin link (when signed in) + socials from
             site_settings. No gold Enquire button here by design. -->
        <div class="hidden md:flex items-center gap-2">
          <ClientOnly>
            <NuxtLink
              v-if="user"
              to="/admin"
              class="inline-flex min-h-[44px] items-center px-2 text-[13px] font-medium font-sans transition-colors duration-300"
              :class="navLinkClasses('/admin')"
            >
              Admin
            </NuxtLink>
          </ClientOnly>
          <a
            v-if="instagramUrl"
            :href="instagramUrl"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Mittal Events on Instagram"
            class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            :class="socialLinkClasses"
          >
            <InstagramIcon class="h-5 w-5" />
          </a>
          <a
            v-if="whatsappHref"
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message Mittal Events on WhatsApp"
            class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            :class="socialLinkClasses"
          >
            <WhatsAppIcon class="h-5 w-5" />
          </a>
          <a
            v-if="youtubeUrl"
            :href="youtubeUrl"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Mittal Events on YouTube"
            class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            :class="socialLinkClasses"
          >
            <YoutubeIcon class="h-5 w-5" />
          </a>
        </div>

        <!-- Mobile hamburger -->
        <button
          ref="menuToggle"
          class="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-transparent transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          :class="menuButtonClasses"
          @click="menuOpen = true"
          aria-label="Open menu"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          aria-controls="mobile-nav-drawer"
        >
          <Menu class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Mobile drawer.
         Teleported to <body> on purpose: once scrolled, the header gets
         `backdrop-blur-md`, and an element with a backdrop-filter becomes
         the containing block for its fixed-position descendants. Left
         inside <header>, `fixed inset-y-0` resolved against the ~70px bar
         instead of the viewport, so the drawer collapsed to a sliver and
         looked like it had not opened. -->
    <ClientOnly>
      <Teleport to="body">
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
              <NuxtImg src="/logo-mark.png" width="64" height="64" alt="" aria-hidden="true" class="h-16 w-16 shrink-0" />
              <span class="font-display text-2xl font-semibold text-ivory-100">MITTAL<span class="font-sans text-xs tracking-widest"> EVENTS</span></span>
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
          <nav class="px-5 py-6 space-y-1" aria-label="Mobile">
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
            <div v-if="instagramUrl || whatsappHref || youtubeUrl" class="flex items-center gap-2 px-4 pt-6">
              <a
                v-if="instagramUrl"
                :href="instagramUrl"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mittal Events on Instagram"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-ivory-100 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <InstagramIcon class="h-5 w-5" />
              </a>
              <a
                v-if="whatsappHref"
                :href="whatsappHref"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Mittal Events on WhatsApp"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-ivory-100 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <WhatsAppIcon class="h-5 w-5" />
              </a>
              <a
                v-if="youtubeUrl"
                :href="youtubeUrl"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mittal Events on YouTube"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-ivory-100 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
              >
                <YoutubeIcon class="h-5 w-5" />
              </a>
            </div>
          </nav>
        </div>
      </Teleport>
    </ClientOnly>
  </header>
</template>
