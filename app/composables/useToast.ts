export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  variant: ToastVariant
  title: string
  description?: string
}

const AUTO_DISMISS_MS = 4000
let toastSeq = 0
const timers = new Map<number, ReturnType<typeof setTimeout>>()

/**
 * Toast notifications (REQ-021). State lives in `useState` so the
 * ToastHost in either layout renders pushes from anywhere; timers
 * run client-side only (pushes happen from event handlers).
 */
export function useToast() {
  const toasts = useState<ToastItem[]>('toasts', () => [])

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
    const timer = timers.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.delete(id)
    }
  }

  function push(
    variant: ToastVariant,
    title: string,
    description?: string,
  ): void {
    const id = ++toastSeq
    const item: ToastItem = description ? { id, variant, title, description } : { id, variant, title }
    toasts.value = [...toasts.value, item]
    timers.set(id, setTimeout(() => dismiss(id), AUTO_DISMISS_MS))
  }

  return {
    toasts,
    dismiss,
    push,
    success: (title: string, description?: string) => push('success', title, description),
    error: (title: string, description?: string) => push('error', title, description),
    info: (title: string, description?: string) => push('info', title, description),
  }
}
