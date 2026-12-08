/**
 * Server-side admin authorization guard.
 *
 * This is the ONLY security boundary for /api/admin/* routes. The client
 * middleware (app/middleware/admin.ts) is UX only and must never be relied
 * on for access control. Every admin API handler calls requireAdmin()
 * before doing any other work.
 *
 * Pattern per steering.md §8. One implementation note: @nuxtjs/supabase's
 * serverSupabaseUser() returns verified JWT claims (JwtPayload), so the
 * Supabase user id is the `sub` claim — claims have no `id` field.
 *
 * Admin accounts are created manually in Supabase Auth plus a matching
 * admin_users row. There is no self-registration.
 */

import { createError, type H3Event } from 'h3'
import { serverSupabaseUser } from '#supabase/server'
import type { AdminRole, AdminUser } from '@prisma/client'
import { prisma } from './prisma'

/**
 * Resolve the AdminUser row for the current session.
 *
 * @throws 401 when there is no Supabase session
 * @throws 403 when the session user has no admin_users row, is inactive,
 *         or (with minRole 'ADMIN') lacks the ADMIN role
 */
export async function requireAdmin(
  event: H3Event,
  minRole: AdminRole = 'EDITOR',
): Promise<AdminUser> {
  const supabaseUser = await serverSupabaseUser(event)
  if (!supabaseUser) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const admin = await prisma.adminUser.findUnique({
    where: { supabaseId: supabaseUser.sub },
  })
  if (!admin || !admin.isActive) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  if (minRole === 'ADMIN' && admin.role !== 'ADMIN') {
    throw createError({ statusCode: 403, statusMessage: 'Admin access required' })
  }
  return admin
}
