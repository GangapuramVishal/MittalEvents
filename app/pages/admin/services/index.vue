<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AdminServiceListItem } from '#shared/types'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import EmptyState from '~/components/ui/EmptyState.vue'
import FormField from '~/components/ui/FormField.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useSeoMeta({ title: 'Services — Mittal Events Admin' })

interface ServiceListResponse {
  success: boolean
  data: AdminServiceListItem[]
}

interface ApiErrorPayload {
  statusMessage?: string
  message?: string
}

const services = ref<AdminServiceListItem[]>([])
const pending = ref(true)
const loadError = ref('')
const search = ref('')

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return services.value
  return services.value.filter(service =>
    service.name.toLowerCase().includes(term) || service.slug.toLowerCase().includes(term),
  )
})

async function loadServices() {
  pending.value = true
  loadError.value = ''
  try {
    const response = await $fetch<ServiceListResponse>('/api/admin/services')
    services.value = response.data
  } catch (err) {
    const payload = (err as { data?: ApiErrorPayload }).data
    loadError.value =
      payload?.statusMessage ??
      payload?.message ??
      'Services could not be loaded. Please try again.'
    services.value = []
  } finally {
    pending.value = false
  }
}

onMounted(loadServices)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="font-display text-2xl text-ink-900">Services</h2>
        <p class="mt-1 text-sm text-stone-600">Service pages shown on the website, in display order.</p>
      </div>
      <BaseButton as="a" href="/admin/services/new">New Service</BaseButton>
    </div>

    <div class="mt-6 max-w-md">
      <FormField label="Search" html-for="service-search">
        <BaseInput
          id="service-search"
          v-model="search"
          type="search"
          placeholder="Name or slug"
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
      <BaseButton class="mt-3" variant="secondary" @click="loadServices">Retry</BaseButton>
    </div>

    <section class="mt-6 rounded-[2px] border border-ivory-200 bg-white">
      <div v-if="pending" class="px-5 py-4">
        <BaseSkeleton v-for="i in 5" :key="i" variant="rect" />
      </div>

      <EmptyState
        v-else-if="!filtered.length"
        :title="search ? 'No services match your search' : 'No services yet'"
        :description="
          search
            ? 'Try a different name or slug.'
            : 'Create the first service with [New Service].'
        "
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-ivory-200 text-xs uppercase tracking-[0.14em] text-stone-600">
              <th class="px-5 py-3 font-medium">Name</th>
              <th class="px-5 py-3 font-medium">Slug</th>
              <th class="px-5 py-3 font-medium">Capabilities</th>
              <th class="px-5 py-3 font-medium">Order</th>
              <th class="px-5 py-3 font-medium">Status</th>
              <th class="px-5 py-3 font-medium"><span class="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="service in filtered"
              :key="service.id"
              class="border-b border-ivory-200 last:border-b-0"
            >
              <td class="px-5 py-3 font-medium text-ink-900">{{ service.name }}</td>
              <td class="px-5 py-3 text-stone-600">{{ service.slug }}</td>
              <td class="px-5 py-3 text-stone-600">{{ service.capabilityIds.length }}</td>
              <td class="px-5 py-3 text-stone-600">{{ service.sortOrder }}</td>
              <td class="px-5 py-3">
                <BaseBadge :variant="service.isActive ? 'success' : 'neutral'">
                  {{ service.isActive ? 'Active' : 'Hidden' }}
                </BaseBadge>
              </td>
              <td class="px-5 py-3 text-right">
                <NuxtLink
                  :to="`/admin/services/${service.id}`"
                  class="inline-flex min-h-[44px] items-center text-sm font-medium text-gold-700 hover:text-gold-800 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2"
                >
                  Edit
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
