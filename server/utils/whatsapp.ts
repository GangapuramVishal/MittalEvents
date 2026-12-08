/**
 * WhatsApp deep links (REQ-012, steering.md §11).
 *
 * This module is pure (no Prisma, no Node APIs) so the same helpers can be
 * used unchanged on the server (e.g. the Admin enquiry detail button landing
 * in REQ-016) and imported by public Vue components.
 *
 * Rules enforced here:
 * - Numbers are stored in `site_settings` in international format
 *   (steering.md §17 rule 12, e.g. `+91XXXXXXXXXX`); every non-digit
 *   character (`+`, spaces, dashes, parentheses) is stripped so the URL is
 *   digits-only — `https://wa.me/{digits}` never contains `+`.
 * - The message is always `encodeURIComponent`-encoded.
 * - No phone number or message is hardcoded here: callers pass values
 *   resolved from `site_settings`. The only literals are the fixed template
 *   wordings from steering.md §11.
 * - No WhatsApp Cloud API and no automated sending — deep links only.
 */

/** Minimal structural shape of the settings the WhatsApp surfaces need. */
export interface WhatsAppSettingsSource {
  whatsappNumbers: { number: string }[] | null
  primaryPhone: string | null
}

/** Strip everything except digits from a phone number. */
export function normalizeWhatsAppDigits(input: string): string {
  return input.replace(/\D/g, '')
}

/**
 * Build a `wa.me` deep link: digits-only number plus URL-encoded text.
 * Returns an empty string when no digits remain, so callers can hide the
 * link instead of rendering a broken one. When the message is empty the
 * `?text=` parameter is omitted entirely.
 */
export function buildWhatsAppUrl(digits: string, message: string): string {
  const normalized = normalizeWhatsAppDigits(digits)
  if (normalized === '') return ''
  const text = message.trim()
  if (text === '') return `https://wa.me/${normalized}`
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
}

/**
 * Resolve the number a public WhatsApp link should point at: the first
 * configured WhatsApp number, falling back to the primary phone.
 */
export function resolveWhatsAppNumber(
  settings: WhatsAppSettingsSource | null | undefined,
): string {
  if (!settings) return ''
  const firstWhatsApp = settings.whatsappNumbers?.find(entry => entry.number.trim() !== '')
  return firstWhatsApp?.number ?? settings.primaryPhone ?? ''
}

// ---------------------------------------------------------------------------
// Message templates (steering.md §11 — exact wordings)
// ---------------------------------------------------------------------------

/** Service page CTA: "Hi Mittal Events, I'm interested in {service name}." */
export function buildServiceWhatsAppMessage(serviceName: string): string {
  return `Hi Mittal Events, I'm interested in ${serviceName}.`
}

/** After an enquiry: "Hi Mittal Events, I just submitted an enquiry. Ref: {reference}." */
export function buildEnquiryWhatsAppMessage(reference: string): string {
  return `Hi Mittal Events, I just submitted an enquiry. Ref: ${reference}.`
}

/**
 * Admin → customer (REQ-016): "Hi {name}, this is Mittal Events regarding
 * your enquiry {reference}." Exported now so the Admin enquiry detail
 * [Open WhatsApp] button can use it unchanged when that page lands.
 */
export function buildAdminCustomerWhatsAppMessage(name: string, reference: string): string {
  return `Hi ${name}, this is Mittal Events regarding your enquiry ${reference}.`
}
