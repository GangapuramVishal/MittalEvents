import type { AdminMe } from '#shared/types'

interface AdminMePayload {
  success: boolean
  data: AdminMe | null
}

interface CachedAdminMe {
  userId: string
  me: AdminMe
}

function statusCodeOf(error: unknown): number | undefined {
  if (error && typeof error === 'object' && 'statusCode' in error) {
    const code = (error as { statusCode: unknown }).statusCode
    return typeof code === 'number' ? code : undefined
  }
  return undefined
}

/**
 * Client-side guard for admin pages (UX only).
 *
 * The security boundary is server-side: every /api/admin/* route calls
 * requireAdmin() (server/utils/auth.ts). This middleware only routes
 * people sensibly:
 *   - no session            → /auth/login
 *   - session, not an admin → / with a notice (403 from /api/admin/me)
 *
 * Apply per page with definePageMeta({ middleware: 'admin' }).
 * /admin/** is ssr:false (nuxt.config routeRules), so this always runs
 * in the browser.
 */
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return

  const client = useSupabaseClient()
  const user = useSupabaseUser()

  // useSupabaseUser can lag session restore on first load — confirm with
  // getSession() before sending anyone to the login page.
  let userId = user.value?.id
  if (!userId) {
    const { data } = await client.auth.getSession()
    userId = data.session?.user.id
    if (!userId) {
      return navigateTo('/auth/login')
    }
  }

  const authNotice = useState<string | null>('auth-notice', () => null)
  const cached = useState<CachedAdminMe | null>('admin-me', () => null)

  // Role already verified for this exact user in this tab session.
  if (cached.value?.userId === userId) return

  try {
    const res = await $fetch<AdminMePayload>('/api/admin/me')
    if (!res.success || !res.data) {
      authNotice.value = 'Your account does not have admin access.'
      return navigateTo('/')
    }
    cached.value = { userId, me: res.data }
  } catch (error) {
    if (statusCodeOf(error) === 401) {
      return navigateTo('/auth/login')
    }
    authNotice.value = 'Your account does not have admin access.'
    return navigateTo('/')
  }
})
