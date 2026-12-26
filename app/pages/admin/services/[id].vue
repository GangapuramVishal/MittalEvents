<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminCapability, AdminMe, AdminServiceDetail } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import FormField from '~/components/ui/FormField.vue'
import MediaPicker from '~/components/media/MediaPicker.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Service — Mittal Events Admin' })

interface ServiceDetailResponse {
  success: boolean
  data: AdminServiceDetail
}

interface CapabilityListResponse {
  success: boolean
  data: AdminCapability[]
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const route = useRoute()
const serviceId = String(route.params.id ?? '')
const isNew = ref(serviceId === 'new')

const meState = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
const isAdmin = computed(() => meState.value?.me.role === 'ADMIN')

const pending = ref(!isNew.value)
const loadError = ref('')
const notFound = ref(false)
const saving = ref(false)
const deleting = ref(false)
const saveError = ref('')
const saveSuccess = ref('')
const showMediaPicker = ref(false)
const showThumbnailMediaPicker = ref(false)

const capabilities = ref<AdminCapability[]>([])
const name = ref('')
const slug = ref('')
const slugEdited = ref(false)
const tagline = ref('')
const shortDescription = ref('')
const description = ref('')
const icon = ref('')
const heroImageUrl = ref('')
const thumbnailUrl = ref('')
const seoTitle = ref('')
const seoDescription = ref('')
const isActive = ref(true)
const sortOrder = ref('0')
const selectedCapabilityIds = ref<string[]>([])

const heading = computed(() => (isNew.value ? 'New Service' : 'Edit Service'))

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function onNameInput(value: string) {
  name.value = value
  if (isNew.value && !slugEdited.value) {
    slug.value = slugify(value)
  }
}

function onSlugInput(value: string) {
  slug.value = value
  slugEdited.value = true
}

function toggleCapability(id: string, checked: boolean) {
  if (checked) {
    if (!selectedCapabilityIds.value.includes(id)) selectedCapabilityIds.value = [...selectedCapabilityIds.value, id]
  } else {
    selectedCapabilityIds.value = selectedCapabilityIds.value.filter(v => v !== id)
  }
}

function applyService(data: AdminServiceDetail) {
  name.value = data.name
  slug.value = data.slug
  tagline.value = data.tagline ?? ''
  shortDescription.value = data.shortDescription
  description.value = data.description
  icon.value = data.icon ?? ''
  heroImageUrl.value = data.heroImageUrl ?? ''
  thumbnailUrl.value = data.thumbnailUrl ?? ''
  seoTitle.value = data.seoTitle ?? ''
  seoDescription.value = data.seoDescription ?? ''
  isActive.value = data.isActive
  sortOrder.value = String(data.sortOrder)
  selectedCapabilityIds.value = [...data.capabilityIds]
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
    const [capabilitiesRes, serviceRes] = await Promise.all([
      $fetch<CapabilityListResponse>('/api/admin/capabilities'),
      isNew.value
        ? Promise.resolve(null)
        : $fetch<ServiceDetailResponse>(`/api/admin/services/${serviceId}`),
    ])
    capabilities.value = capabilitiesRes.data
    if (serviceRes) applyService(serviceRes.data)
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 404) notFound.value = true
    loadError.value = apiErrorMessage(err, 'Service could not be loaded. Please try again.')
  } finally {
    pending.value = false
  }
}

async function saveService() {
  saveError.value = ''
  saveSuccess.value = ''

  const order = Number(sortOrder.value)
  if (!Number.isInteger(order) || order < 0) {
    saveError.value = 'Sort order must be a whole number of 0 or more.'
    return
  }

  const body = {
    name: name.value.trim(),
    slug: slug.value.trim(),
    tagline: tagline.value.trim() || null,
    shortDescription: shortDescription.value.trim(),
    description: description.value.trim(),
    icon: icon.value.trim() || null,
    heroImageUrl: heroImageUrl.value.trim() || null,
    thumbnailUrl: thumbnailUrl.value.trim() || null,
    seoTitle: seoTitle.value.trim() || null,
    seoDescription: seoDescription.value.trim() || null,
    isActive: isActive.value,
    sortOrder: order,
    capabilityIds: selectedCapabilityIds.value,
  }

  saving.value = true
  try {
    if (isNew.value) {
      const response = await $fetch<ServiceDetailResponse>('/api/admin/services', {
        method: 'POST',
        body,
      })
      await navigateTo(`/admin/services/${response.data.id}`)
    } else {
      const response = await $fetch<ServiceDetailResponse>(`/api/admin/services/${serviceId}`, {
        method: 'PUT',
        body,
      })
      applyService(response.data)
      saveSuccess.value = 'Service saved.'
    }
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Service could not be saved. Please try again.')
  } finally {
    saving.value = false
  }
}

async function deleteService() {
  if (!window.confirm(`Delete service "${name.value}"? This cannot be undone.`)) return
  deleting.value = true
  saveError.value = ''
  try {
    await $fetch(`/api/admin/services/${serviceId}`, { method: 'DELETE' })
    await navigateTo('/admin/services')
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Service could not be deleted. Please try again.')
    deleting.value = false
  }
}

onMounted(loadPage)
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/services"
      class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
    >
      ← Back to services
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
      <h2 class="font-display text-xl text-ink-900">Service not found</h2>
      <p class="mt-2 text-sm text-stone-600">Return to the list to choose another service.</p>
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
      <p v-if="!isNew" class="mt-1 text-sm text-stone-600">Slug changes break existing public links — change with care.</p>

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

      <form class="mt-6 space-y-5 rounded-[2px] border border-ivory-200 bg-white px-5 py-5" @submit.prevent="saveService">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Name" html-for="service-name" required>
            <BaseInput
              id="service-name"
              :model-value="name"
              placeholder="Weddings & Engagements"
              :maxlength="120"
              :disabled="saving"
              @update:model-value="onNameInput"
            />
          </FormField>
          <FormField label="Slug" html-for="service-slug" required>
            <BaseInput
              id="service-slug"
              :model-value="slug"
              placeholder="weddings-engagements"
              :maxlength="100"
              :disabled="saving"
              @update:model-value="onSlugInput"
            />
          </FormField>
        </div>

        <FormField label="Tagline" html-for="service-tagline">
          <BaseInput id="service-tagline" v-model="tagline" :maxlength="160" :disabled="saving" />
        </FormField>

        <FormField label="Short Description" html-for="service-short" required>
          <BaseTextarea id="service-short" v-model="shortDescription" :rows="3" :maxlength="500" :disabled="saving" />
        </FormField>

        <FormField label="Description" html-for="service-description" required>
          <BaseTextarea id="service-description" v-model="description" :rows="8" :maxlength="10000" :disabled="saving" />
        </FormField>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Icon (Lucide name)" html-for="service-icon">
            <BaseInput id="service-icon" v-model="icon" placeholder="Sparkles" :maxlength="60" :disabled="saving" />
          </FormField>
          <FormField label="Sort Order" html-for="service-sort">
            <BaseInput id="service-sort" v-model="sortOrder" type="number" inputmode="numeric" :disabled="saving" />
          </FormField>
        </div>

        <FormField label="Hero Image URL" html-for="service-hero">
          <div class="flex flex-wrap gap-2">
            <div class="min-w-[220px] flex-1">
              <BaseInput id="service-hero" v-model="heroImageUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
            </div>
            <BaseButton type="button" variant="secondary" :disabled="saving" @click="showMediaPicker = !showMediaPicker">
              Choose from Media Library
            </BaseButton>
          </div>
        </FormField>
        <div v-if="showMediaPicker" class="rounded-[2px] border border-ivory-200 p-3">
          <MediaPicker @select="(payload) => { heroImageUrl = payload.url; showMediaPicker = false }" />
        </div>

        <FormField label="Card Thumbnail URL" html-for="service-thumbnail">
          <div class="flex flex-wrap gap-2">
            <div class="min-w-[220px] flex-1">
              <BaseInput id="service-thumbnail" v-model="thumbnailUrl" type="url" inputmode="url" :maxlength="2048" :disabled="saving" />
            </div>
            <BaseButton type="button" variant="secondary" :disabled="saving" @click="showThumbnailMediaPicker = !showThumbnailMediaPicker">
              Choose from Media Library
            </BaseButton>
          </div>
        </FormField>
        <div v-if="showThumbnailMediaPicker" class="rounded-[2px] border border-ivory-200 p-3">
          <MediaPicker @select="(payload) => { thumbnailUrl = payload.url; showThumbnailMediaPicker = false }" />
        </div>

        <fieldset>
          <legend class="text-sm font-medium text-ink-800">Capabilities</legend>
          <p v-if="!capabilities.length" class="mt-2 text-sm text-stone-600">No capabilities exist yet.</p>
          <div v-else class="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            <BaseCheckbox
              v-for="capability in capabilities"
              :key="capability.id"
              :label="capability.title"
              :disabled="saving"
              :model-value="selectedCapabilityIds.includes(capability.id)"
              @update:model-value="toggleCapability(capability.id, $event)"
            />
          </div>
        </fieldset>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="SEO Title" html-for="service-seo-title">
            <BaseInput id="service-seo-title" v-model="seoTitle" :maxlength="160" :disabled="saving" />
          </FormField>
          <FormField label="SEO Description" html-for="service-seo-description">
            <BaseInput id="service-seo-description" v-model="seoDescription" :maxlength="320" :disabled="saving" />
          </FormField>
        </div>

        <BaseCheckbox v-model="isActive" label="Active (visible on the website)" :disabled="saving" />

        <div class="flex flex-wrap items-center gap-3 border-t border-ivory-200 pt-5">
          <BaseButton type="submit" :loading="saving" :disabled="saving || deleting">
            {{ isNew ? 'Create Service' : 'Save Service' }}
          </BaseButton>
          <template v-if="!isNew && isAdmin">
            <BaseButton
              type="button"
              variant="secondary"
              :loading="deleting"
              :disabled="saving || deleting"
              @click="deleteService"
            >
              Delete Service
            </BaseButton>
          </template>
        </div>
      </form>
    </template>
  </div>
</template>
