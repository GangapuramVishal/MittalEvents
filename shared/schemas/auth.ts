import { z } from 'zod'

/**
 * Zod schema for the admin login form (client-side validation).
 *
 * Credential verification itself happens server-side in Supabase Auth;
 * this schema only blocks obviously invalid input before the sign-in call.
 * No password-length policy is imposed here — accounts are created by an
 * administrator in Supabase Auth, which enforces its own policy.
 */
export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export type LoginFormData = z.infer<typeof loginSchema>
