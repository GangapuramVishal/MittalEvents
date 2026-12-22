/**
 * Prisma client singleton.
 *
 * Uses the `pg` connection pool (via @prisma/adapter-pg) instead of the
 * default engine so that every Prisma query reuses a single pool — important
 * for Supabase's transaction-mode pooler, which does not support prepared
 * statements. See steering.md §6 and §17.
 *
 * Import the client from here, never construct `PrismaClient` elsewhere:
 *
 *   import { prisma } from '~/server/utils/prisma'
 *
 * On Nitro's server we resolve modules via the `~~/` root alias so the
 * singleton is shared across hot reloads.
 */

import prismaPkg from '@prisma/client'
import type { PrismaClient as PrismaClientType } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

// @prisma/client is CommonJS; Node ESM (Netlify/Nitro output) can't resolve
// named exports from it, so destructure from the default export.
const { PrismaClient } = prismaPkg

// `pg` ships its own types; ensure @types/pg is present (pulled transitively
// by @prisma/adapter-pg in the lockfile).
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Supabase pooler holds the connection; cap idle clients to stay within
  // per-project limits.
  max: 10,
})

const adapter = new PrismaPg(pool)

// Global cache to survive HMR during `nuxt dev`. The flag is server-only.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClientType }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}