<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminAchievement, AdminMe } from '#shared/types'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Achievements — Mittal Events Admin' })

interface AchievementListResponse {
  success: boolean
  data: AdminAchievement[]
}

interface AchievementResponse {
  success: boolean
  data: AdminAchievement
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const meState = useState<{ userId: string; me: AdminMe } | null>('admin-me', () => null)
const isAdmin = computed(() => meState.value?.me.role === 'ADMIN')

const achievements = ref<AdminAchievement[]>([])
const pending = ref(true)
const loadError = ref('')

const editingId = ref<string | null>(null)
const saving = ref(false)
const deletingId = ref<string | null>(null)
const formError = ref('')
const formSuccess = ref('')

const label = ref('')
const value = ref('')
const suffix = ref('')
const icon = ref('')
const sortOrder = ref('0')
const isActive = ref(true)

const formHeading = computed(() => (editingId.value ? 'Edit Achievement' : 'New Achievement'))

function apiErrorMessage(err: unknown, fallback: string): string {
  const payload = (err as { data?: ApiErrorPayload }).data
  return payload?.statusMessage ?? payload?.message ?? fallback
}

function resetForm() {
  editingId.value = null
  label.value = ''
  value.value = ''
  suffix.value = ''
  icon.value = ''
  sortOrder.value = '0'
  isActive.value = true
}

function startEdit(achievement: AdminAchievement) {
  editingId.value = achievement.id
  label.value = achievement.label
  value.value = achievement.value
  suffix.value = achievement.suffix ?? ''
  icon.value = achievement.icon ?? ''
  sortOrder.value = String(achievement.sortOrder)
  isActive.value = achievement.isActive
  formError.value = ''
  formSuccess.value = ''
}

async function loadAchievements() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<AchievementListResponse>('/api/admin/achievements')
    achievements.value = response.data
  } catch (err) {
    loadError.value = apiErrorMessage(err, 'Achievements could not be loaded. Please try again.')
    achievements.value = []
  } finally {
    pending.value = false
  }
}

async function saveAchievement() {
  formError.value = ''
  formSuccess.value = ''

  const order = Number(sortOrder.value)
  if (!Number.isInteger(order) || order < 0) {
    formError.value = 'Sort order must be a whole number of 0 or more.'
    return
  }

  const body = {
    label: label.value.trim(),
    value: value.value.trim(),
    suffix: suffix.value.trim() || null,
    icon: icon.value.trim() || null,
    sortOrder: order,
    isActive: isActive.value,
  }

  saving.value = true
  try {
    if (editingId.value) {
      await $fetch<AchievementResponse>(`/api/admin/achievements/${editingId.value}`, {
        method: 'PUT',
        body,
      })
      formSuccess.value = 'Achievement saved.'
    } else {
      await $fetch<AchievementResponse>('/api/admin/achievements', { method: 'POST', body })
      formSuccess.value = 'Achievement created.'
    }
    resetForm()
    await loadAchievements()
  } catch (err) {
    formError.value = apiErrorMessage(err, 'Achievement could not be saved. Please try again.')
  } finally {
    saving.value = false
  }
}

async function deleteAchievement(achievement: AdminAchievement) {
  if (!window.confirm(`Delete achievement "${achievement.label}"? This cannot be undone.`)) return
  deletingId.value = achievement.id
  formError.value = ''
  try {
    await $fetch(`/api/admin/achievements/${achievement.id}`, { method: 'DELETE' })
    if (editingId.value === achievement.id) resetForm()
    await loadAchievements()
  } catch (err) {
    formError.value = apiErrorMessage(err, 'Achievement could not be deleted. Please try again.')
  } finally {
    deletingId.value = null
  }
}

onMounted(loadAchievements)
</script>

<template>
  <div>
    <div>
      <h2 class="font-display text-2xl text-ink-900">Achievements</h2>
      <p class="mt-1 text-sm text-stone-600">
        Shown on the website only when active. Add only achievements that are genuinely true.
      </p>
    </div>

    <div
      v-if="loadError && !pending"
      class="mt-6 rounded-[2px] border border-danger/20 bg-danger/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-danger">{{ loadError }}</p>
      <BaseButton class="mt-3" variant="secondary" @click="loadAchievements">Retry</BaseButton>
    </div>

    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white">
      <div class="border-b border-ivory-200 px-5 py-4">
        <h3 class="text-sm font-semibold text-ink-900">All Achievements</h3>
      </div>

      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 4" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!achievements.length"
        title="No achievements yet"
        description="The achievements strip stays hidden on the website until a real, active record exists."
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[620px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Display</th>
              <th class="px-5 py-3 font-medium">Label</th>
              <th class="px-5 py-3 font-medium">Order</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="achievement in achievements"
              :key="achievement.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3 font-medium text-ink-900">
                {{ achievement.value }}{{ achievement.suffix ?? '' }}
              </td>
              <td class="px-5 py-3 text-stone-600">{{ achievement.label }}</td>
              <td class="px-5 py-3 text-stone-600">{{ achievement.sortOrder }}</td>
              <td class="px-5 py-3">
                <BaseBadge :variant="achievement.isActive ? 'success' : 'neutral'">
                  {{ achievement.isActive ? 'Active' : 'Hidden' }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3">
                <div class="flex justify-end gap-2">
                  <BaseButton type="button" variant="ghost" size="sm" :disabled="saving" @click="startEdit(achievement)">
                    Edit
                  </BaseButton>
                  <BaseButton
                    v-if="isAdmin"
                    type="button"
                    variant="ghost"
                    size="sm"
                    :loading="deletingId === achievement.id"
                    :disabled="saving || deletingId !== null"
                    @click="deleteAchievement(achievement)"
                  >
                    Delete
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Create / edit form -->
    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white px-5 py-5">
      <h3 class="font-display text-xl text-ink-900">{{ formHeading }}</h3>

      <div v-if="formError" class="mt-4 rounded-[2px] border border-danger/20 bg-danger/10 px-3 py-2" role="alert">
        <p class="text-sm text-danger">{{ formError }}</p>
      </div>
      <div v-if="formSuccess" class="mt-4 rounded-[2px] border border-success/20 bg-success/10 px-3 py-2" role="status">
        <p class="text-sm text-success">{{ formSuccess }}</p>
      </div>

      <form class="mt-4 space-y-4" @submit.prevent="saveAchievement">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField label="Value" html-for="achievement-value" required>
            <BaseInput id="achievement-value" v-model="value" placeholder="500" :maxlength="60" :disabled="saving" />
          </FormField>
          <FormField label="Suffix" html-for="achievement-suffix">
            <BaseInput id="achievement-suffix" v-model="suffix" placeholder="+" :maxlength="30" :disabled="saving" />
          </FormField>
          <FormField label="Icon (Lucide name)" html-for="achievement-icon">
            <BaseInput id="achievement-icon" v-model="icon" placeholder="Award" :maxlength="60" :disabled="saving" />
          </FormField>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Label" html-for="achievement-label" required>
            <BaseInput id="achievement-label" v-model="label" placeholder="Events delivered" :maxlength="120" :disabled="saving" />
          </FormField>
          <FormField label="Sort Order" html-for="achievement-sort">
            <BaseInput id="achievement-sort" v-model="sortOrder" type="number" inputmode="numeric" :disabled="saving" />
          </FormField>
        </div>

        <BaseCheckbox v-model="isActive" label="Active (visible on the website)" :disabled="saving" />

        <div class="flex flex-wrap gap-3">
          <BaseButton type="submit" :loading="saving" :disabled="saving">
            {{ editingId ? 'Save Achievement' : 'Create Achievement' }}
          </BaseButton>
          <BaseButton v-if="editingId" type="button" variant="secondary" :disabled="saving" @click="resetForm">
            Cancel Edit
          </BaseButton>
        </div>
      </form>
    </section>
  </div>
</template>
