<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Search } from '@lucide/vue'
import type { MediaAsset } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BasePagination from '~/components/ui/BasePagination.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FieldError from '~/components/ui/FieldError.vue'
import FormField from '~/components/ui/FormField.vue'
import ImageUploader from '~/components/media/ImageUploader.vue'

interface Props {
  modelValue?: string
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  limit: 24,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (
    e: 'select',
    payload: { url: string; thumbUrl: string; altText: string; asset: MediaAsset },
  ): void
}>()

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

const searchInput = ref('')
const search = ref('')
const items = ref<MediaAsset[]>([])
const total = ref(0)
const page = ref(1)
const totalPages = ref(1)
const isLoading = ref(false)
const error = ref('')
const selected = ref<MediaAsset | null>(null)
const selectedAltText = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

const hasResults = computed(() => items.value.length > 0)
const canInsert = computed(() => !!selected.value && !!selectedAltText.value.trim())

async function loadMedia() {
  isLoading.value = true
  error.value = ''
  try {
    const response = await $fetch<MediaListResponse>('/api/admin/media', {
      query: { page: page.value, limit: props.limit, search: search.value || undefined },
    })
    items.value = response.data.items
    total.value = response.data.total
    totalPages.value = response.data.totalPages
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    error.value =
      payload?.statusMessage ??
      payload?.message ??
      'Media could not be loaded. Please try again.'
    items.value = []
    total.value = 0
  } finally {
    isLoading.value = false
  }
}

watch(searchInput, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    search.value = value.trim()
    page.value = 1
    if (selected.value) {
      selected.value = null
      selectedAltText.value = ''
    }
  }, 300)
})

watch([search, page], loadMedia)

function selectAsset(asset: MediaAsset) {
  selected.value = asset
  selectedAltText.value = asset.altText ?? ''
  error.value = ''
}

// Upload straight from the picker: refresh the grid (newest first) and
// pre-select the freshly uploaded asset so it can be inserted immediately.
async function onUploaded(asset: MediaAsset) {
  searchInput.value = ''
  search.value = ''
  page.value = 1
  await loadMedia()
  selectAsset(asset)
}

function insert() {
  if (!selected.value || !canInsert.value) return
  const altText = selectedAltText.value.trim()
  emit('update:modelValue', selected.value.url)
  emit('select', {
    url: selected.value.url,
    thumbUrl: selected.value.thumbUrl,
    altText,
    asset: selected.value,
  })
}

onMounted(loadMedia)
</script>

<template>
  <div class="bg-white font-sans text-ink-800">
    <FormField label="Upload a new image" html-for="media-picker-upload">
      <ImageUploader @uploaded="onUploaded" />
    </FormField>

    <FormField class="mt-5" label="Search media by file name" html-for="media-picker-search">
      <div class="relative">
        <Search
          class="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-stone-600"
          aria-hidden="true"
        />
        <BaseInput
          id="media-picker-search"
          v-model="searchInput"
          type="search"
          inputmode="search"
          placeholder="Search file namesâ€¦"
          aria-label="Search media by file name"
          style="padding-left: 2.25rem"
        />
      </div>
    </FormField>

    <FieldError v-if="error" class="mt-3" :message="error" />
    <div v-if="error" class="mt-2">
      <BaseButton type="button" variant="secondary" size="sm" :loading="isLoading" @click="loadMedia">
        Retry
      </BaseButton>
    </div>

    <!-- Loading skeletons -->
    <div
      v-if="isLoading"
      class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading media"
    >
      <BaseSkeleton v-for="n in 8" :key="n" variant="square" />
    </div>

    <!-- Grid -->
    <div
      v-else-if="hasResults"
      class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      role="listbox"
      aria-label="Uploaded media"
    >
      <button
        v-for="asset in items"
        :key="asset.id"
        type="button"
        role="option"
        :aria-selected="selected?.id === asset.id"
        class="group overflow-hidden rounded-[2px] border bg-white text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
        :class="selected?.id === asset.id ? 'border-gold-500' : 'border-ivory-200 hover:border-gold-400'"
        @click="selectAsset(asset)"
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
        <span class="block truncate px-2 py-1.5 text-xs text-stone-600 group-hover:text-ink-800">
          {{ asset.fileName }}
        </span>
      </button>
    </div>

    <EmptyState
      v-else-if="!error"
      title="No media found"
      :description="search ? 'No uploaded images match that file name yet.' : 'No images uploaded yet. Upload one using the uploader above.'"
      class="mt-4"
    />

    <BasePagination
      v-if="totalPages > 1"
      class="mt-4 max-w-sm"
      :current-page="page"
      :total-pages="totalPages"
      @page-change="page = $event"
    />

    <!-- Insert panel -->
    <div v-if="selected" class="mt-5 rounded-[2px] border border-ivory-200 bg-ivory-50 p-4">
      <p class="text-sm font-medium text-ink-800">
        Selected: <span class="text-stone-600">{{ selected.fileName }}</span>
      </p>
      <FormField class="mt-3" label="Alt text" html-for="media-picker-alt" required>
        <BaseInput
          id="media-picker-alt"
          v-model="selectedAltText"
          placeholder="Short description of the image"
          :maxlength="255"
          :error="!selectedAltText.trim()"
        />
      </FormField>
      <FieldError
        v-if="!selectedAltText.trim()"
        :message="'Alt text is required before inserting this image.'"
      />
      <div class="mt-4">
        <BaseButton type="button" variant="primary" :disabled="!canInsert" @click="insert">
          Insert image
        </BaseButton>
      </div>
    </div>

    <p v-if="total > 0" class="mt-3 text-xs text-stone-600">
      {{ total }} uploaded {{ total === 1 ? 'image' : 'images' }}
    </p>
  </div>
</template>
