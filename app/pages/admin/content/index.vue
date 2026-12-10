<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminContentBlock } from '#shared/types'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'
import MediaPicker from '~/components/media/MediaPicker.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Content — Mittal Events Admin' })

interface ContentBlockListResponse {
  success: boolean
  data: AdminContentBlock[]
}

interface ContentBlockResponse {
  success: boolean
  data: AdminContentBlock
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

/** Friendly headings for known page groups; unknown groups show their raw name capitalised. */
const PAGE_HEADINGS: Record<string, string> = {
  home: 'Home',
  about: 'About',
  contact: 'Contact',
  footer: 'Footer',
  global: 'Global',
  legal: 'Legal',
}

interface EditableBlock extends AdminContentBlock {
  draft: string
}

const blocks = ref<EditableBlock[]>([])
const pending = ref(true)
const loadError = ref('')
const search = ref('')
const savingKey = ref<string | null>(null)
const savedKey = ref<string | null>(null)
const blockError = ref('')
const pickerForKey = ref<string | null>(null)

const groups = computed(() => {
  const term = search.value.trim().toLowerCase()
  const visible = term
    ? blocks.value.filter(block =>
        block.label.toLowerCase().includes(term) || block.key.toLowerCase().includes(term),
      )
    : blocks.value

  const byPage = new Map<string, EditableBlock[]>()
  for (const block of visible) {
    const list = byPage.get(block.page) ?? []
    list.push(block)
    byPage.set(block.page, list)
  }
  return [...byPage.entries()].map(([page, items]) => ({
    page,
    heading: PAGE_HEADINGS[page] ?? page.charAt(0).toUpperCase() + page.slice(1),
    items,
  }))
})

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

function isLong(block: EditableBlock): boolean {
  return block.type === 'RICH_TEXT' || block.draft.length > 120
}

async function loadBlocks() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<ContentBlockListResponse>('/api/admin/content-blocks')
    blocks.value = response.data.map(block => ({ ...block, draft: block.value }))
  } catch (err) {
    loadError.value = apiErrorMessage(err, 'Content could not be loaded. Please try again.')
    blocks.value = []
  } finally {
    pending.value = false
  }
}

async function saveBlock(block: EditableBlock) {
  savingKey.value = block.key
  savedKey.value = null
  blockError.value = ''
  try {
    const response = await $fetch<ContentBlockResponse>(
      `/api/admin/content-blocks/${encodeURIComponent(block.key)}`,
      { method: 'PUT', body: { value: block.draft } },
    )
    block.value = response.data.value
    block.draft = response.data.value
    block.updatedAt = response.data.updatedAt
    savedKey.value = block.key
  } catch (err) {
    blockError.value = apiErrorMessage(err, 'Content could not be saved. Please try again.')
  } finally {
    savingKey.value = null
  }
}

function onPickerSelect(block: EditableBlock, payload: { url: string }) {
  block.draft = payload.url
  pickerForKey.value = null
}

onMounted(loadBlocks)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Content</h2>
      <p class="mt-1 text-sm text-stone-600">
        Website copy, grouped by page. Saves appear on the site immediately.
      </p>
    </div>

    <div class="mt-6 max-w-md">
      <FormField label="Search content" html-for="content-search">
        <BaseInput
          id="content-search"
          v-model="search"
          type="search"
          placeholder="Label or key"
          inputmode="search"
        />
      </FormField>
    </div>

    <div
      v-if="loadError && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadBlocks">Retry</BaseButton>
    </div>

    <div v-if="pending" class="mt-6 space-y-3">
      <BaseSkeleton v-for="i in 6" :key="i" variant="rect" />
    </div>

    <EmptyState
      v-else-if="!blocks.length && !loadError"
      title="No content blocks yet"
      description="Content blocks are created by the database seed. Run the seed to populate this page."
    />

    <template v-else>
      <section
        v-for="group in groups"
        :key="group.page"
        class="mt-6 rounded-[2px] border border-ivory-200 bg-white px-5 py-5"
      >
        <h3 class="font-display text-xl text-ink-900">{{ group.heading }}</h3>

        <div class="mt-4 space-y-5">
          <div v-for="block in group.items" :key="block.key" class="border-t border-ivory-200 pt-4 first:border-t-0 first:pt-0">
            <FormField :label="block.label" :html-for="`content-${block.key}`">
              <BaseTextarea
                v-if="isLong(block)"
                :id="`content-${block.key}`"
                v-model="block.draft"
                :rows="block.type === 'RICH_TEXT' ? 8 : 3"
                :maxlength="50000"
                :disabled="savingKey === block.key"
                :aria-label="block.label"
              />
              <BaseInput
                v-else
                :id="`content-${block.key}`"
                v-model="block.draft"
                :type="block.type === 'URL' || block.type === 'IMAGE_URL' ? 'url' : 'text'"
                inputmode="url"
                :maxlength="50000"
                :disabled="savingKey === block.key"
                :aria-label="block.label"
              />
            </FormField>
            <p class="mt-1 text-xs text-stone-600">
              Key: <span class="font-medium">{{ block.key }}</span> · {{ block.type }}
            </p>

            <div v-if="block.type === 'IMAGE_URL'" class="mt-2">
              <BaseButton
                type="button"
                variant="ghost"
                size="sm"
                :disabled="savingKey === block.key"
                @click="pickerForKey = pickerForKey === block.key ? null : block.key"
              >
                Choose from Media Library
              </BaseButton>
              <div v-if="pickerForKey === block.key" class="mt-2 rounded-[2px] border border-ivory-200 p-3">
                <MediaPicker @select="onPickerSelect(block, $event)" />
              </div>
            </div>

            <div class="mt-3 flex flex-wrap items-center gap-3">
              <BaseButton
                type="button"
                size="sm"
                :loading="savingKey === block.key"
                :disabled="savingKey !== null"
                @click="saveBlock(block)"
              >
                Save
              </BaseButton>
              <span v-if="savedKey === block.key" class="text-sm text-success" role="status">Saved.</span>
              <span v-if="savingKey === block.key && blockError" class="text-sm text-danger" role="alert">{{ blockError }}</span>
            </div>
          </div>
        </div>
      </section>

      <EmptyState
        v-if="search && !groups.length"
        title="No content matches your search"
        description="Try a different label or key."
      />
    </template>
  </div>
</template>
