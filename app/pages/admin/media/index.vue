<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { AdminMe, MediaAsset } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BasePagination from '~/components/ui/BasePagination.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'
import ImageUploader from '~/components/media/ImageUploader.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Media — Mittal Events Admin' })

interface MediaListResponse {
  success: boolean
  data: {
    items: MediaAsset[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const meState = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
const isAdmin = computed(() => meState.value?.me.role === 'ADMIN')

const items = ref<MediaAsset[]>([])
const total = ref(0)
const page = ref(1)
const totalPages = ref(1)
const pending = ref(true)
const loadError = ref('')
const actionError = ref('')
const deletingId = ref<string | null>(null)

const searchInput = ref('')
const search = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(searchInput, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    search.value = value.trim()
    page.value = 1
  }, 300)
})

watch([search, page], loadMedia)

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

async function loadMedia() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<MediaListResponse>('/api/admin/media', {
      query: { page: page.value, limit: 24, search: search.value || undefined },
    })
    items.value = response.data.items
    total.value = response.data.total
    totalPages.value = response.data.totalPages
  } catch (err) {
    loadError.value = apiErrorMessage(err, 'Media could not be loaded. Please try again.')
    items.value = []
    total.value = 0
    totalPages.value = 1
  } finally {
    pending.value = false
  }
}

async function onUploaded() {
  searchInput.value = ''
  search.value = ''
  page.value = 1
  actionError.value = ''
  await loadMedia()
}

async function deleteAsset(asset: MediaAsset) {
  if (!window.confirm(`Delete "${asset.fileName}"? This cannot be undone.`)) return
  deletingId.value = asset.id
  actionError.value = ''
  try {
    await $fetch(`/api/admin/media/${asset.id}`, { method: 'DELETE' })
    await loadMedia()
  } catch (err) {
    // 409 responses list where the image is still referenced — surface as-is.
    actionError.value = apiErrorMessage(err, 'This image could not be deleted. Please try again.')
  } finally {
    deletingId.value = null
  }
}

onMounted(loadMedia)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Media Library</h2>
      <p class="mt-1 text-sm text-stone-600">
        Uploaded images are stored in Supabase Storage and can be selected anywhere an image is needed (hero backgrounds, services, portfolio).
      </p>
    </div>

    <div v-if="actionError" class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3" role="alert">
      <p class="text-sm text-danger">{{ actionError }}</p>
    </div>

    <!-- Upload -->
    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
      <h3 class="font-display text-xl text-ink-900">Upload Image</h3>
      <p class="mt-1 text-sm text-stone-600">JPG, PNG or WebP · maximum 10 MB · alt text required.</p>
      <div class="mt-4 max-w-xl">
        <ImageUploader @uploaded="onUploaded" />
      </div>
    </section>

    <!-- Library -->
    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h3 class="font-display text-xl text-ink-900">
          All Images
          <span v-if="total" class="text-sm text-stone-600">({{ total }})</span>
        </h3>
        <FormField label="Search by file name" html-for="media-search">
          <BaseInput
            id="media-search"
            v-model="searchInput"
            type="search"
            inputmode="search"
            placeholder="Search file names…"
            aria-label="Search media by file name"
          />
        </FormField>
      </div>

      <div v-if="loadError && !pending" class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3" role="alert">
        <p class="text-sm text-danger">{{ loadError }}</p>
        <BaseButton class="mt-3" variant="secondary" @click="loadMedia">Retry</BaseButton>
      </div>

      <div v-if="pending" class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true">
        <BaseSkeleton v-for="i in 8" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!items.length && !loadError"
        class="mt-6"
        title="No images yet"
        :description="search ? 'No uploaded images match that file name yet.' : 'Upload your first image using the uploader above.'"
      />

      <div v-else-if="items.length" class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <figure
          v-for="asset in items"
          :key="asset.id"
          class="overflow-hidden rounded-[2px] border border-ivory-200 bg-white"
        >
          <NuxtImg
            :src="asset.thumbUrl"
            :alt="asset.altText ?? asset.fileName"
            format="webp"
            width="400"
            height="400"
            loading="lazy"
            class="aspect-square w-full object-cover"
          />
          <figcaption class="px-3 py-2">
            <span class="block truncate text-xs font-medium text-ink-900">{{ asset.fileName }}</span>
            <span v-if="asset.altText" class="mt-0.5 line-clamp-2 block text-xs text-stone-600">{{ asset.altText }}</span>
            <div v-if="isAdmin" class="mt-2">
              <BaseButton
                type="button"
                variant="ghost"
                size="sm"
                :loading="deletingId === asset.id"
                :disabled="deletingId !== null"
                @click="deleteAsset(asset)"
              >
                Delete
              </BaseButton>
            </div>
          </figcaption>
        </figure>
      </div>

      <BasePagination
        v-if="totalPages > 1"
        class="mt-6"
        :current-page="page"
        :total-pages="totalPages"
        @page-change="page = $event"
      />
    </section>
  </div>
</template>
