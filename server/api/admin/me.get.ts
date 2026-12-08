import { requireAdmin } from '../../utils/auth'

/**
 * GET /api/admin/me
 *
 * Returns the signed-in admin's profile (id, email, name, role).
 * 401 unauthenticated · 403 not an active admin (via requireAdmin).
 * Response envelope per steering.md §8.
 */
export default defineEventHandler(async (event) => {
  try {
    const admin = await requireAdmin(event)
    return {
      success: true,
      data: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/admin/me', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})
