<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  currentPage?: number
  totalPages?: number
  siblingCount?: number
  onPageChange?: (page: number) => void
}

const props = withDefaults(defineProps<Props>(), {
  currentPage: 1,
  totalPages: 1,
  siblingCount: 1,
  onPageChange: () => {},
})

const emit = defineEmits<{
  (e: 'page-change', page: number): void
}>()

const totalPages = computed(() => Math.max(props.totalPages, 1))

const pages = computed(() => {
  const total = totalPages.value
  const current = props.currentPage
  const sib = Math.max(props.siblingCount, 1)

  if (total <= sib * 2 + 3) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const totalSiblings = sib * 2 + 1
  const start = Math.max(current - sib, 1)
  const end = Math.min(start + totalSiblings - 1, total)

  let list: (number | '…')[] = []

  if (start > 1) {
    list.push(1)
    if (start > 2) list.push('…')
  }
  for (let i = start; i <= end; i++) {
    list.push(i)
  }
  if (end < total) {
    if (end < total - 1) list.push('…')
    list.push(total)
  }

  return list
})

function prevPage() {
  if (props.currentPage > 1) {
    emit('page-change', props.currentPage - 1)
  }
}

function nextPage() {
  if (props.currentPage < totalPages.value) {
    emit('page-change', props.currentPage + 1)
  }
}
</script>

<template>
  <div class="flex rounded-[2px] bg-ivory-50 font-sans overflow-hidden">
    <button
      @click="prevPage"
      :disabled="props.currentPage <= 1"
      class="relative flex items-center rounded-l-[2px] px-3 py-2 text-sm font-medium text-ink-700 border-r border-ivory-200 hover:bg-gold-50/50"
      aria-label="Previous page"
    >
      <svg
        class="h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          class="stroke-ink-700 stroke-2"
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M15 19l-7-7 7-7"
        ></path>
      </svg>
    </button>

    <div class="flex-1 flex justify-center items-center">
      <template v-for="(p, index) in pages" :key="index">
        <button
          v-if="typeof p !== 'number'"
          class="px-3 py-2 text-sm text-stone-500 select-none"
        >
          …
        </button>
        <button
          v-else
          :class="p === props.currentPage ? 'bg-gold-50 text-gold-600' : 'px-3 py-2 text-sm font-medium text-ink-700 hover:bg-gold-50/50'"
          @click="emit('page-change', p)"
        >
          {{ p }}
        </button>
      </template>
    </div>

    <button
      @click="nextPage"
      :disabled="props.currentPage >= totalPages"
      class="relative flex items-center rounded-r-[2px] px-3 py-2 text-sm font-medium text-ink-700 border-l border-ivory-200 hover:bg-gold-50/50"
      aria-label="Next page"
    >
      <svg
        class="h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          class="stroke-ink-700 stroke-2"
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M10 5l7 7-7 7"
        ></path>
      </svg>
    </button>
  </div>
</template>