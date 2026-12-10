<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type {
  AdminMe,
  AdminPortfolioDetail,
  AdminServiceListItem,
} from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import FormField from '~/components/ui/FormField.vue'
import MediaPicker from '~/components/media/MediaPicker.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Portfolio Event — Mittal Events Admin' })

interface PortfolioDetailResponse {
  success: boolean
  data: AdminPortfolioDetail
}

interface ServiceListResponse {
  success: boolean
  data: AdminServiceListItem[]
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

/** Editable gallery row: IMAGE uses url/thumbUrl, VIDEO_EMBED uses url as the page URL. */
interface GalleryImageForm {
  kind: 'IMAGE' | 'VIDEO_EMBED'
  url: string
  thumbUrl: string | null
  caption: string
}

const route = useRoute()
const eventId = String(route.params.id ?? '')
const isNew = ref(eventId === 'new')

const meState = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
const isAdmin = computed(() => meState.value?.me.role === 'ADMIN')

const pending = ref(!isNew.value)
const loadError = ref('')
const notFound = ref(false)
const saving = ref(false)
const deleting = ref(false)
const saveError = ref('')
const saveSuccess = ref('')
const showCoverPicker = ref(false)
const showGalleryPicker = ref(false)

const services = ref<AdminServiceListItem[]>([])
const title = ref('')
const slug = ref('')
const slugEdited = ref(false)
const serviceId = ref('NONE')
const city = ref('')
const eventDate = ref('')
const summary = ref('')
const description = ref('')
const coverImageUrl = ref('')
const isFeatured = ref(false)
const isActive = ref(true)
const sortOrder = ref('0')
const gallery = ref<GalleryImageForm[]>([])
const videoUrlInput = ref('')
const videoCaptionInput = ref('')

const heading = computed(() => (isNew.value ? 'New Portfolio Event' : 'Edit Portfolio Event'))

const serviceOptions = computed(() => [
  { value: 'NONE', label: 'No service' },
  ...services.value.map(service => ({ value: service.id, label: service.name })),
])

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function onTitleInput(value: string) {
  title.value = value
  if (isNew.value && !slugEdited.value) slug.value = slugify(value)
}

function onSlugInput(value: string) {
  slug.value = value
  slugEdited.value = true
}

function applyEvent(data: AdminPortfolioDetail) {
  title.value = data.title
  slug.value = data.slug
  serviceId.value = data.serviceId ?? 'NONE'
  city.value = data.city ?? ''
  eventDate.value = data.eventDate ? data.eventDate.slice(0, 10) : ''
  summary.value = data.summary ?? ''
  description.value = data.description ?? ''
  coverImageUrl.value = data.coverImageUrl ?? ''
  isFeatured.value = data.isFeatured
  isActive.value = data.isActive
  sortOrder.value = String(data.sortOrder)
  gallery.value = data.images.map(image => ({
    kind: image.kind,
    url: image.url,
    thumbUrl: image.thumbUrl,
    caption: image.caption ?? '',
  }))
}

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

async function loadPage() {
  pending.value = true
  loadError.value = ''
  notFound.value = false
  try {
    const [servicesRes, eventRes] = await Promise.all([
      $fetch<ServiceListResponse>('/api/admin/services'),
      isNew.value
        ? Promise.resolve(null)
        : $fetch<PortfolioDetailResponse>(`/api/admin/portfolio/${eventId}`),
    ])
    services.value = servicesRes.data
    if (eventRes) applyEvent(eventRes.data)
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 404) notFound.value = true
    loadError.value = apiErrorMessage(err, 'Portfolio event could not be loaded. Please try again.')
  } finally {
    pending.value = false
  }
}

function addGalleryImage(payload: { url: string; thumbUrl: string; altText: string }) {
  gallery.value = [...gallery.value, {
    kind: 'IMAGE',
    url: payload.url,
    thumbUrl: payload.thumbUrl || null,
    caption: payload.altText,
  }]
  showGalleryPicker.value = false
}

function addGalleryVideo() {
  const url = videoUrlInput.value.trim()
  if (!url) return
  gallery.value = [...gallery.value, {
    kind: 'VIDEO_EMBED',
    url,
    thumbUrl: null,
    caption: videoCaptionInput.value.trim(),
  }]
  videoUrlInput.value = ''
  videoCaptionInput.value = ''
}

function removeGalleryItem(index: number) {
  gallery.value = gallery.value.filter((_, i) => i !== index)
}

async function saveEvent() {
  saveError.value = ''
  saveSuccess.value = ''

  const order = Number(sortOrder.value)
  if (!Number.isInteger(order) || order < 0) {
    saveError.value = 'Sort order must be a whole number of 0 or more.'
    return
  }

  const body = {
    title: title.value.trim(),
    slug: slug.value.trim(),
    serviceId: serviceId.value === 'NONE' ? null : serviceId.value,
    city: city.value.trim() || null,
    eventDate: eventDate.value || null,
    summary: summary.value.trim() || null,
    description: description.value.trim() || null,
    coverImageUrl: coverImageUrl.value.trim() || null,
    isFeatured: isFeatured.value,
    isActive: isActive.value,
    sortOrder: order,
    images: gallery.value.map(image =>
      image.kind === 'IMAGE'
        ? {
            kind: 'IMAGE' as const,
            url: image.url,
            thumbUrl: image.thumbUrl,
            caption: image.caption.trim() || null,
          }
        : {
            kind: 'VIDEO_EMBED' as const,
            videoUrl: image.url,
            caption: image.caption.trim() || null,
          },
    ),
  }

  saving.value = true
  try {
    if (isNew.value) {
      const response = await $fetch<PortfolioDetailResponse>('/api/admin/portfolio', {
        method: 'POST',
        body,
      })
      await navigateTo(`/admin/portfolio/${response.data.id}`)
    } else {
      const response = await $fetch<PortfolioDetailResponse>(`/api/admin/portfolio/${eventId}`, {
        method: 'PUT',
        body,
      })
      applyEvent(response.data)
      saveSuccess.value = 'Portfolio event saved.'
    }
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Portfolio event could not be saved. Please try again.')
  } finally {
    saving.value = false
  }
}

async function deleteEvent() {
  if (!window.confirm(`Delete portfolio event "${title.value}"? This cannot be undone.`)) return
  deleting.value = true
  saveError.value = ''
  try {
    await $fetch(`/api/admin/portfolio/${eventId}`, { method: 'DELETE' })
    await navigateTo('/admin/portfolio')
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Portfolio event could not be deleted. Please try again.')
    deleting.value = false
  }
}

onMounted(loadPage)
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/portfolio"
      class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
    >
      ← Back to portfolio
    </NuxtLink>

    <div v-if="pending" class="mt-4">
      <BaseSkeleton variant="heading" width="40%" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
      <BaseSkeleton variant="rect" />
    </div>

    <div
      v-else-if="notFound"
      class="mt-4 rounded-[2px] border border-ivory-200 bg-white px-5 py-10 text-center"
    >
      <h2 class="font-display text-xl text-ink-900">Portfolio event not found</h2>
      <p class="mt-2 text-sm text-stone-600">Return to the list to choose another event.</p>
    </div>

    <div
      v-else-if="loadError"
      class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadPage">Retry</BaseButton>
    </div>

    <template v-else>
      <h2 class="mt-2 font-display text-2xl text-ink-900">{{ heading }}</h2>
      <p class="mt-1 text-sm text-stone-600">
        Only genuine past Mittal Events events may be published here. Hidden events stay off the website.
      </p>

      <div
        v-if="saveError"
        class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
        role="alert"
      >
        <p class="text-sm text-danger">{{ saveError }}</p>
      </div>
      <div
        v-if="saveSuccess"
        class="mt-4 rounded-[2px] border border-success/20 bg-success/10 px-4 py-3"
        role="status"
      >
        <p class="text-sm text-success">{{ saveSuccess }}</p>
      </div>

      <form class="mt-6 space-y-5 rounded-[2px] border border-ivory-200 bg-white px-5 py-5" @submit.prevent="saveEvent">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Title" html-for="portfolio-title" required>
            <BaseInput
              id="portfolio-title"
              :model-value="title"
              :maxlength="160"
              :disabled="saving"
              @update:model-value="onTitleInput"
            />
          </FormField>
          <FormField label="Slug" html-for="portfolio-slug" required>
            <BaseInput
              id="portfolio-slug"
              :model-value="slug"
              :maxlength="100"
              :disabled="saving"
              @update:model-value="onSlugInput"
            />
          </FormField>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <FormField label="Service" html-for="portfolio-service">
            <BaseSelect id="portfolio-service" v-model="serviceId" :options="serviceOptions" :disabled="saving" />
          </FormField>
          <FormField label="City" html-for="portfolio-city">
            <BaseInput id="portfolio-city" v-model="city" :maxlength="120" :disabled="saving" />
          </FormField>
          <FormField label="Event Date" html-for="portfolio-date">
            <BaseInput id="portfolio-date" v-model="eventDate" type="date" :disabled="saving" />
          </FormField>
        </div>

        <FormField label="Summary" html-for="portfolio-summary">
          <BaseTextarea id="portfolio-summary" v-model="summary" :rows="3" :maxlength="500" :disabled="saving" />
        </FormField>

        <FormField label="Description" html-for="portfolio-description">
          <BaseTextarea id="portfolio-description" v-model="description" :rows="6" :maxlength="10000" :disabled="saving" />
        </FormField>

        <FormField label="Cover Image URL" html-for="portfolio-cover">
          <div class="flex flex-wrap gap-2">
            <div class="min-w-[220px] flex-1">
              <BaseInput id="portfolio-cover" v-model="coverImageUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
            </div>
            <BaseButton type="button" variant="secondary" :disabled="saving" @click="showCoverPicker = !showCoverPicker">
              Choose from Media Library
            </BaseButton>
          </div>
        </FormField>
        <div v-if="showCoverPicker" class="rounded-[2px] border border-ivory-200 p-3">
          <MediaPicker @select="(payload) => { coverImageUrl = payload.url; showCoverPicker = false }" />
        </div>

        <!-- Gallery -->
        <fieldset>
          <legend class="text-sm font-medium text-ink-800">Gallery</legend>
          <p class="mt-1 text-sm text-stone-600">
            Images from the media library, or YouTube / Vimeo / Instagram reel links. Order is top to bottom.
          </p>

          <ol v-if="gallery.length" class="mt-4 space-y-3">
            <li
              v-for="(image, index) in gallery"
              :key="index"
              class="rounded-[2px] border border-ivory-200 bg-ivory-50 px-4 py-3"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-medium uppercase tracking-[0.14em] text-stone-600">
                  {{ image.kind === 'IMAGE' ? 'Image' : 'Video' }} {{ index + 1 }}
                </span>
                <BaseButton type="button" variant="ghost" size="sm" :disabled="saving" @click="removeGalleryItem(index)">
                  Remove
                </BaseButton>
              </div>
              <p class="mt-1 truncate text-sm text-ink-800">{{ image.url }}</p>
              <div class="mt-2">
                <BaseInput
                  v-model="image.caption"
                  :maxlength="255"
                  placeholder="Caption (optional)"
                  :aria-label="`Caption for gallery item ${index + 1}`"
                  :disabled="saving"
                />
              </div>
            </li>
          </ol>
          <p v-else class="mt-3 text-sm text-stone-600">No gallery items yet.</p>

          <div class="mt-4 flex flex-wrap gap-2">
            <BaseButton type="button" variant="secondary" :disabled="saving" @click="showGalleryPicker = !showGalleryPicker">
              Add Image from Media Library
            </BaseButton>
          </div>
          <div v-if="showGalleryPicker" class="mt-3 rounded-[2px] border border-ivory-200 p-3">
            <MediaPicker @select="addGalleryImage" />
          </div>

          <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <FormField label="Video URL (YouTube, Vimeo, Instagram)" html-for="portfolio-video-url">
              <BaseInput id="portfolio-video-url" v-model="videoUrlInput" type="url" inputmode="url" placeholder="https://www.youtube.com/watch?v=…" :maxlength="2048" :disabled="saving" />
            </FormField>
            <FormField label="Video Caption" html-for="portfolio-video-caption">
              <BaseInput id="portfolio-video-caption" v-model="videoCaptionInput" :maxlength="255" :disabled="saving" />
            </FormField>
            <BaseButton type="button" variant="secondary" :disabled="saving || !videoUrlInput.trim()" @click="addGalleryVideo">
              Add Video
            </BaseButton>
          </div>
        </fieldset>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Sort Order" html-for="portfolio-sort">
            <BaseInput id="portfolio-sort" v-model="sortOrder" type="number" inputmode="numeric" :disabled="saving" />
          </FormField>
        </div>

        <div class="flex flex-wrap gap-x-8">
          <BaseCheckbox v-model="isActive" label="Active (visible on the website)" :disabled="saving" />
          <BaseCheckbox v-model="isFeatured" label="Featured on homepage" :disabled="saving" />
        </div>

        <div class="flex flex-wrap items-center gap-3 border-t border-ivory-200 pt-5">
          <BaseButton type="submit" :loading="saving" :disabled="saving || deleting">
            {{ isNew ? 'Create Event' : 'Save Event' }}
          </BaseButton>
          <template v-if="!isNew && isAdmin">
            <BaseButton
              type="button"
              variant="secondary"
              :loading="deleting"
              :disabled="saving || deleting"
              @click="deleteEvent"
            >
              Delete Event
            </BaseButton>
          </template>
        </div>
      </form>
    </template>
  </div>
</template>
