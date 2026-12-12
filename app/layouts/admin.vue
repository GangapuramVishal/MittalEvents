<template>
  <div class="min-h-screen bg-white font-sans">
    <!-- Sidebar (desktop) -->
    <aside class="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white border-r border-ivory-200">
      <div class="px-6 pt-6">
        <NuxtLink to="/admin" class="flex min-h-[44px] items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" aria-label="MITTAL EVENTS Admin, dashboard">
          <NuxtImg src="/logo-mark.png" width="48" height="48" alt="" aria-hidden="true" class="h-12 w-12 shrink-0" />
          <span class="flex flex-col items-start">
            <span class="font-display text-xl font-medium leading-none text-ink-900">MITTAL</span>
            <span class="mt-1 font-sans text-[0.65rem] font-medium uppercase leading-none tracking-[0.3em] text-gold-800">Events</span>
          </span>
        </NuxtLink>
      </div>
      <nav class="px-6 pb-6 pt-3 space-y-2">
        <NuxtLink
          to="/admin"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Dashboard
        </NuxtLink>
        <NuxtLink
          to="/admin/enquiries"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Enquiries
        </NuxtLink>
        <NuxtLink
          to="/admin/portfolio"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Portfolio
        </NuxtLink>
        <NuxtLink
          to="/admin/services"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          Services
        </NuxtLink>
        <NuxtLink
          to="/admin/testimonials"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Testimonials
        </NuxtLink>
        <NuxtLink
          to="/admin/achievements"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Achievements
        </NuxtLink>
        <NuxtLink
          to="/admin/media"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Media
        </NuxtLink>
        <NuxtLink
          to="/admin/content"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Content
        </NuxtLink>
        <NuxtLink
          to="/admin/settings"
          class="flex min-h-[44px] items-center gap-3 px-3 py-2 rounded-[2px] text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </NuxtLink>
      </nav>
    </aside>

    <!-- Mobile sidebar toggle -->
    <button
      class="lg:hidden fixed top-4 left-4 z-50 inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-2 rounded-[2px] bg-white border border-ivory-200 shadow focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
      @click="sidebarOpen = !sidebarOpen"
      :aria-expanded="sidebarOpen"
      aria-controls="admin-mobile-sidebar"
      aria-label="Toggle sidebar"
    >
      <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>

    <!-- Mobile sidebar overlay -->
    <div
      v-if="sidebarOpen"
      class="lg:hidden fixed inset-0 z-40 bg-black/50"
      @click="sidebarOpen = false"
    ></div>
    <aside
      v-if="sidebarOpen"
      id="admin-mobile-sidebar"
      role="dialog"
      aria-modal="true"
      aria-label="Admin navigation"
      class="lg:hidden fixed inset-y-0 left-0 w-64 bg-white border-r border-ivory-200 z-50"
    >
      <div class="flex items-center justify-between px-4 pt-4">
        <span class="flex items-center gap-2">
          <NuxtImg src="/logo-mark.png" width="40" height="40" alt="" aria-hidden="true" class="h-10 w-10 shrink-0" />
          <span class="flex flex-col items-start">
            <span class="font-display text-base font-medium leading-none text-ink-900">MITTAL</span>
            <span class="mt-[3px] font-sans text-[0.6rem] font-medium uppercase leading-none tracking-[0.3em] text-gold-800">Events</span>
          </span>
        </span>
        <button
          ref="drawerCloseButton"
          type="button"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-ivory-200 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
          aria-label="Close sidebar"
          @click="sidebarOpen = false"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <nav class="p-6 space-y-2" aria-label="Admin mobile">
        <NuxtLink to="/admin" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Dashboard</NuxtLink>
        <NuxtLink to="/admin/enquiries" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Enquiries</NuxtLink>
        <NuxtLink to="/admin/portfolio" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Portfolio</NuxtLink>
        <NuxtLink to="/admin/services" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Services</NuxtLink>
        <NuxtLink to="/admin/testimonials" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Testimonials</NuxtLink>
        <NuxtLink to="/admin/achievements" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Achievements</NuxtLink>
        <NuxtLink to="/admin/media" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Media</NuxtLink>
        <NuxtLink to="/admin/content" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Content</NuxtLink>
        <NuxtLink to="/admin/settings" class="flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" @click="sidebarOpen = false">Settings</NuxtLink>
      </nav>
    </aside>

    <!-- Main content -->
    <main class="lg:ml-64 min-h-screen">
      <header class="sticky top-0 z-30 bg-white border-b border-ivory-200">
        <div class="flex items-center justify-between px-6 py-4">
          <NuxtLink
            to="/admin"
            class="font-display text-xl text-ink-900 rounded-[2px] hover:text-gold-700 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
            aria-label="Mittal Events Admin, go to dashboard"
          >
            Mittal Events Admin
          </NuxtLink>
          <div class="flex items-center gap-4">
            <span class="text-sm text-stone-600 hidden sm:block">Admin</span>
            <button class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-1 rounded-[2px] hover:bg-gold-50 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2" aria-label="Log out" @click="logout">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <div class="p-6">
        <slot />
      </div>
    </main>
    <OfflineBanner />
    <ToastHost />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { AdminMe } from '#shared/types'
import OfflineBanner from '~/components/layout/OfflineBanner.vue'
import ToastHost from '~/components/ui/ToastHost.vue'

const sidebarOpen = ref(false)
const drawerCloseButton = ref<HTMLButtonElement | null>(null)

function onSidebarKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    sidebarOpen.value = false
  }
}

watch(sidebarOpen, async (open) => {
  if (open) {
    document.addEventListener('keydown', onSidebarKeydown)
    await nextTick()
    drawerCloseButton.value?.focus()
  } else {
    document.removeEventListener('keydown', onSidebarKeydown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onSidebarKeydown)
})

const route = useRoute()
watch(() => route.fullPath, () => {
  sidebarOpen.value = false
})

async function logout() {
  // Clear the cached /api/admin/me result (set by the admin middleware)
  // so the next sign-in re-verifies the role.
  const cached = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
  cached.value = null
  await useSupabaseClient().auth.signOut()
  await navigateTo('/auth/login')
}
</script>