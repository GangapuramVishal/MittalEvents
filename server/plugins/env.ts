/**
 * Environment validation at boot.
 *
 * Reads every variable required for Phase 1, validates its shape where a
 * value is present, and logs a warning for anything missing — but does NOT
 * throw. This lets the project run locally with placeholder values (no
 * Supabase/Resend accounts configured yet) and validates properly once real
 * credentials are provided.
 *
 * See docs/mittal-events/phase-1-requirements.md Appendix A.
 */
export default defineNitroPlugin(() => {
  const env = (key: string) => process.env[key]

  const missing: string[] = []
  const invalid: { key: string; reason: string }[] = []

  // Required (but non-fatal): local placeholders allowed until real creds exist
  if (!env('DATABASE_URL')) missing.push('DATABASE_URL')
  if (!env('DIRECT_URL')) missing.push('DIRECT_URL')
  if (!env('SUPABASE_URL')) missing.push('SUPABASE_URL')
  if (!env('SUPABASE_ANON_KEY')) missing.push('SUPABASE_ANON_KEY')
  if (!env('SUPABASE_SERVICE_ROLE_KEY')) missing.push('SUPABASE_SERVICE_ROLE_KEY')
  if (!env('RESEND_API_KEY')) missing.push('RESEND_API_KEY')
  if (!env('EMAIL_FROM')) missing.push('EMAIL_FROM')
  else if (!/@/.test(env('EMAIL_FROM')!)) invalid.push({ key: 'EMAIL_FROM', reason: 'Expected to contain "@"' })

  if (!env('NOTIFICATION_EMAIL')) missing.push('NOTIFICATION_EMAIL')
  else if (!/@/.test(env('NOTIFICATION_EMAIL')!)) invalid.push({ key: 'NOTIFICATION_EMAIL', reason: 'Expected to contain "@"' })

  if (!env('NUXT_PUBLIC_SITE_URL')) missing.push('NUXT_PUBLIC_SITE_URL')
  else if (!/^https?:\/\//.test(env('NUXT_PUBLIC_SITE_URL')!)) invalid.push({ key: 'NUXT_PUBLIC_SITE_URL', reason: 'Expected to start with http:// or https://' })

  if (!env('NUXT_PUBLIC_SUPABASE_URL')) missing.push('NUXT_PUBLIC_SUPABASE_URL')
  else if (!/^https?:\/\//.test(env('NUXT_PUBLIC_SUPABASE_URL')!)) invalid.push({ key: 'NUXT_PUBLIC_SUPABASE_URL', reason: 'Expected to be a valid URL' })

  if (!env('NUXT_PUBLIC_SUPABASE_ANON_KEY')) missing.push('NUXT_PUBLIC_SUPABASE_ANON_KEY')

  // Log warnings (never fatal)
  missing.forEach((key) =>
    console.warn(`[env] Missing environment variable: ${key}. Set it in .env or leave empty for inactive features.`),
  )
  invalid.forEach(({ key, reason }) =>
    console.warn(`[env] Invalid environment variable: ${key}. ${reason}`),
  )
})