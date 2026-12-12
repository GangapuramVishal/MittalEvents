<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ImagePlus, X } from '@lucide/vue'
import type { MediaAsset } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import FieldError from '~/components/ui/FieldError.vue'
import FormField from '~/components/ui/FormField.vue'

interface Props {
  modelValue?: MediaAsset | null
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: MediaAsset | null): void
  (e: 'uploaded', value: MediaAsset): void
}>()

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const HEIC_EXTENSIONS = ['.heic', '.heif']

interface UploadErrorPayload {
  statusCode?: number
  statusMessage?: string
  message?: string
}

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const previewUrl = ref('')
const altText = ref('')
const isDragging = ref(false)
const isUploading = ref(false)
const progress = ref(0)
const error = ref('')

const uploadedAsset = computed(() => props.modelValue)
const shownFileName = computed(
  () => selectedFile.value?.name ?? uploadedAsset.value?.fileName ?? '',
)
const shownFileSize = computed(() =>
  selectedFile.value
    ? formatBytes(selectedFile.value.size)
    : uploadedAsset.value
      ? formatBytes(uploadedAsset.value.sizeBytes)
      : '',
)

watch(
  () => props.modelValue,
  (asset) => {
    if (asset && !selectedFile.value) {
      altText.value = asset.altText ?? ''
    }
  },
  { immediate: true },
)

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function clearPreview() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = ''
  }
}

function validateFile(file: File): string {
  const lowerName = file.name.toLowerCase()
  if (HEIC_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    return 'HEIC images are not supported. Please export the photo as JPG, PNG or WebP and upload again.'
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'This file is not a supported image. Please upload a JPG, PNG or WebP image.'
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'This file is larger than 10 MB. Please choose a smaller image.'
  }
  return ''
}

function acceptFile(file: File | undefined) {
  if (!file || props.disabled || isUploading.value) return
  error.value = ''
  const validationError = validateFile(file)
  if (validationError) {
    error.value = validationError
    return
  }
  clearPreview()
  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
}

function onFileInput(event: Event) {
  const target = event.target as HTMLInputElement
  acceptFile(target.files?.[0])
  target.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  acceptFile(event.dataTransfer?.files?.[0])
}

function openFileDialog() {
  if (props.disabled || isUploading.value) return
  fileInput.value?.click()
}

function onDropzoneKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openFileDialog()
  }
}

function removeSelection() {
  clearPreview()
  selectedFile.value = null
  altText.value = ''
  error.value = ''
  progress.value = 0
  emit('update:modelValue', null)
}

function uploadErrorMessage(xhr: XMLHttpRequest): string {
  try {
    const payload = JSON.parse(xhr.responseText) as UploadErrorPayload
    return (
      payload.statusMessage ??
      payload.message ??
      'The upload could not be completed. Please try again.'
    )
  } catch {
    return 'The upload could not be completed. Please try again.'
  }
}

function upload() {
  if (!selectedFile.value || isUploading.value) return
  error.value = ''
  if (!altText.value.trim()) {
    error.value =
      'Alt text is required. Describe the image briefly for visitors who cannot see it.'
    return
  }

  const formData = new FormData()
  formData.append('file', selectedFile.value)
  formData.append('altText', altText.value.trim())

  isUploading.value = true
  progress.value = 0

  const xhr = new XMLHttpRequest()
  xhr.open('POST', '/api/admin/upload', true)
  xhr.upload.onprogress = (event) => {
    if (event.lengthComputable) {
      progress.value = Math.round((event.loaded / event.total) * 100)
    }
  }
  xhr.onload = () => {
    isUploading.value = false
    if (xhr.status >= 200 && xhr.status < 300) {
      try {
        const payload = JSON.parse(xhr.responseText) as {
          success: boolean
          data: MediaAsset
        }
        clearPreview()
        selectedFile.value = null
        progress.value = 0
        emit('update:modelValue', payload.data)
        emit('uploaded', payload.data)
      } catch {
        error.value = 'The upload response could not be read. Please try again.'
      }
    } else {
      error.value = uploadErrorMessage(xhr)
    }
  }
  xhr.onerror = () => {
    isUploading.value = false
    error.value = 'The upload failed. Check your connection and try again.'
  }
  xhr.send(formData)
}

onBeforeUnmount(clearPreview)
</script>

<template>
  <div class="bg-white text-ink-800 font-sans">
    <!-- Dropzone -->
    <div
      v-if="!selectedFile && !uploadedAsset"
      role="button"
      tabindex="0"
      aria-label="Upload an image: drag and drop, or press Enter to browse"
      class="flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[2px] border border-dashed bg-ivory-50 px-4 py-8 text-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
      :class="isDragging ? 'border-gold-500 bg-gold-50' : 'border-ivory-200 hover:border-gold-400'"
      @click="openFileDialog"
      @keydown="onDropzoneKeydown"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="onDrop"
    >
      <ImagePlus class="h-8 w-8 text-gold-600" aria-hidden="true" />
      <p class="text-sm font-medium text-ink-800">
        Drag an image here, or <span class="text-gold-700 underline underline-offset-2">browse</span>
      </p>
      <p class="text-xs text-stone-600">JPG, PNG or WebP Â· maximum 10 MB</p>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/webp,.heic,.heif"
      class="hidden"
      :disabled="disabled || isUploading"
      @change="onFileInput"
    >

    <!-- Selected / uploaded preview (explicit v-if: the hidden file input
         above sits between dropzone and preview, so v-else cannot bind) -->
    <div
      v-if="selectedFile || uploadedAsset"
      class="rounded-[2px] border border-ivory-200 bg-white"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="onDrop"
    >
      <!-- Local blob preview: object URLs cannot pass through @nuxt/image's
           server provider, so this one preview uses a CSS background.
           Uploaded assets below render through NuxtImg. -->
      <div
        v-if="selectedFile"
        role="img"
        aria-hidden="true"
        class="aspect-[16/9] w-full bg-cover bg-center"
        :style="previewUrl ? { backgroundImage: `url(${previewUrl})` } : undefined"
      />
      <NuxtImg
        v-else-if="uploadedAsset"
        :src="uploadedAsset.thumbUrl"
        :alt="uploadedAsset.altText ?? uploadedAsset.fileName"
        format="webp"
        width="800"
        height="450"
        class="aspect-[16/9] w-full object-cover"
      />

      <div class="flex items-start justify-between gap-3 px-4 py-3">
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-ink-800">{{ shownFileName }}</p>
          <p class="text-xs text-stone-600">{{ shownFileSize }}</p>
        </div>
        <button
          type="button"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-ivory-200 text-ink-700 hover:border-danger hover:text-danger focus-visible:outline-2 focus-visible:outline-gold-500 disabled:opacity-50"
          :disabled="disabled || isUploading"
          aria-label="Remove image and choose another"
          @click="removeSelection"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div class="px-4 pb-4">
        <FormField
          label="Alt text"
          html-for="image-uploader-alt"
          :required="!uploadedAsset"
        >
          <BaseInput
            id="image-uploader-alt"
            v-model="altText"
            :disabled="disabled || isUploading || !!uploadedAsset"
            :error="!!error && !altText.trim()"
            placeholder="Short description of the image"
            :maxlength="255"
          />
        </FormField>
        <FieldError v-if="error && !altText.trim()" :message="error" />

        <div
          v-if="isUploading"
          class="mt-4"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Upload progress"
        >
          <div class="h-1.5 w-full rounded-[2px] bg-ivory-200">
            <div
              class="h-full rounded-[2px] bg-gold-gradient transition-[width] duration-200"
              :style="{ width: `${progress}%` }"
            />
          </div>
          <p class="mt-1.5 text-xs text-stone-600">Uploadingâ€¦ {{ progress }}%</p>
        </div>

        <div v-if="selectedFile" class="mt-4 flex flex-wrap gap-2">
          <BaseButton
            type="button"
            variant="primary"
            :loading="isUploading"
            :disabled="disabled"
            @click="upload"
          >
            Upload image
          </BaseButton>
          <BaseButton
            type="button"
            variant="ghost"
            :disabled="disabled || isUploading"
            @click="removeSelection"
          >
            Remove and choose another
          </BaseButton>
        </div>
      </div>
    </div>

    <FieldError
      v-if="error && (altText.trim() || !selectedFile)"
      class="mt-2"
      :message="error"
    />
  </div>
</template>
