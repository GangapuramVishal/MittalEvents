/**
 * Email notifications via Resend (REQ-011). Templates follow steering.md §11.
 *
 * - notifyAdmin(enquiry): alerts the team inbox — recipient is
 *   `site_settings.notificationEmail`, falling back to the NOTIFICATION_EMAIL
 *   env var. Subject: "New enquiry {reference} — {serviceLabel or General}".
 * - acknowledgeCustomer(enquiry): thanks the customer, but only when they
 *   provided an email address. Contact window comes from
 *   `site_settings.enquiryAutoReplyDays`.
 *
 * Sender is the EMAIL_FROM env var; the admin link is built from
 * NUXT_PUBLIC_SITE_URL. No addresses are hardcoded anywhere.
 *
 * Resilience rules:
 * - When RESEND_API_KEY is missing or still a placeholder (e.g. `re_your_key`
 *   from .env.example) the send is skipped with a one-time warning so local
 *   development without credentials keeps working.
 * - These helpers never throw: failures are logged and swallowed so enquiry
 *   creation is never blocked by email (Done-when criterion 3).
 * - Logs contain only the enquiry reference — never full emails or phones.
 */

import { Resend } from 'resend'
import { prisma } from './prisma'

/** The enquiry fields the email templates need. Structurally matches the Prisma Enquiry row. */
export interface EnquiryNotificationData {
  id: string
  reference: string
  name: string
  phone: string
  email: string | null
  serviceLabel: string | null
  eventDate: Date | null
  cityVenue: string | null
  guestCount: string | null
  budgetRange: string | null
  message: string | null
  sourcePage: string | null
  createdAt: Date
}

interface EmailSettings {
  notificationEmail: string | null
  enquiryAutoReplyDays: number
  primaryPhone: string | null
  publicEmail: string | null
}

interface TemplateField {
  label: string
  value: string | null
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** Escape user-supplied text before it lands in an HTML email body. */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Trim a possibly-empty string down to null when there is nothing in it. */
function clean(value: string | null | undefined): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

/** One-time warnings, keyed so a missing credential doesn't spam the log. */
const warnedKeys = new Set<string>()
function warnOnce(key: string, message: string): void {
  if (warnedKeys.has(key)) return
  warnedKeys.add(key)
  console.warn(`[email] ${message}`)
}

/** Dates are stored UTC and rendered in IST (steering.md §17 rule 11). */
function formatDateIST(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatDateTimeIST(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

// ---------------------------------------------------------------------------
// Configuration resolution — settings first, env as fallback, nothing hardcoded
// ---------------------------------------------------------------------------

async function loadSettings(): Promise<EmailSettings> {
  const settings = await prisma.siteSetting.findUnique({
    where: { id: 'singleton' },
    select: {
      notificationEmail: true,
      enquiryAutoReplyDays: true,
      primaryPhone: true,
      publicEmail: true,
    },
  })

  return {
    // Admin Panel value wins; env NOTIFICATION_EMAIL is the fallback.
    notificationEmail:
      clean(settings?.notificationEmail) ?? clean(process.env.NOTIFICATION_EMAIL),
    enquiryAutoReplyDays: settings?.enquiryAutoReplyDays ?? 1,
    primaryPhone: clean(settings?.primaryPhone),
    publicEmail: clean(settings?.publicEmail),
  }
}

function getFromAddress(): string | null {
  return clean(process.env.EMAIL_FROM)
}

function getSiteUrl(): string {
  const url = clean(process.env.NUXT_PUBLIC_SITE_URL) ?? 'https://mittalevents.in'
  return url.replace(/\/+$/, '')
}

/**
 * A key counts as configured only when present and not an obvious placeholder
 * (e.g. `re_your_key` from .env.example). Real keys and Resend test keys
 * (`re_test_...`) pass this check.
 */
function isResendConfigured(apiKey: string | undefined): apiKey is string {
  if (!apiKey) return false
  const key = apiKey.trim()
  if (key.length < 10) return false
  return !/your[-_]|placeholder|xxxx/i.test(key)
}

let resendClient: Resend | null = null

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY
  if (!isResendConfigured(apiKey)) {
    warnOnce(
      'resend-unconfigured',
      'RESEND_API_KEY is missing or a placeholder — email notifications skipped.',
    )
    return null
  }
  resendClient ??= new Resend(apiKey)
  return resendClient
}

// ---------------------------------------------------------------------------
// Rendering — one field list drives both the HTML table and the text version
// ---------------------------------------------------------------------------

function renderFieldsText(fields: TemplateField[]): string {
  return fields
    .map(f => `${f.label}: ${f.value ?? '—'}`)
    .join('\n')
}

function renderFieldsHtml(fields: TemplateField[]): string {
  const rows = fields
    .map(f => {
      const display = f.value
        ? escapeHtml(f.value).replaceAll('\n', '<br>')
        : '—'
      return (
        `<tr>` +
        `<td style="padding:8px 12px;border-bottom:1px solid #EFE9DB;color:#6B5126;font-size:12px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;vertical-align:top;">${escapeHtml(f.label)}</td>` +
        `<td style="padding:8px 12px;border-bottom:1px solid #EFE9DB;color:#171715;font-size:14px;line-height:1.6;">${display}</td>` +
        `</tr>`
      )
    })
    .join('')
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;">${rows}</table>`
}

function wrapHtml(title: string, introHtml: string, bodyHtml: string, outroHtml = ''): string {
  return (
    `<div style="font-family:Inter,Arial,sans-serif;color:#171715;max-width:640px;margin:0 auto;padding:8px 4px;">` +
    `<p style="margin:0 0 8px;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#AF8838;">Mittal Events</p>` +
    `<h1 style="margin:0 0 16px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:28px;line-height:1.2;">${escapeHtml(title)}</h1>` +
    `<hr style="border:none;border-top:1px solid #C9A24B;margin:0 0 20px;">` +
    introHtml +
    bodyHtml +
    outroHtml +
    `</div>`
  )
}

// ---------------------------------------------------------------------------
// Dispatch — the only place Resend is called. Never throws.
// ---------------------------------------------------------------------------

async function dispatch(opts: {
  to: string
  subject: string
  html: string
  text: string
  reference: string
}): Promise<boolean> {
  const from = getFromAddress()
  if (!from) {
    warnOnce('email-from-missing', 'EMAIL_FROM is not set — email notifications skipped.')
    return false
  }

  const client = getResendClient()
  if (!client) return false

  try {
    const { error } = await client.emails.send({
      from,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    })
    if (error) {
      // Resend error messages are API-generated and carry no recipient PII;
      // log the class + status only, never the address it was sent to.
      console.error(
        `[email] send failed ref=${opts.reference} name=${error.name} status=${error.statusCode ?? 'n/a'}`,
      )
      return false
    }
    console.log(`[email] sent ref=${opts.reference}`)
    return true
  } catch (err) {
    console.error(
      `[email] send threw ref=${opts.reference} ${err instanceof Error ? err.name : 'unknown error'}`,
    )
    return false
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Alert the team about a new enquiry (steering.md §11, team notification).
 * Recipient: site_settings.notificationEmail → env NOTIFICATION_EMAIL.
 * Returns true when the email was handed to Resend. Never throws.
 */
export async function notifyAdmin(enquiry: EnquiryNotificationData): Promise<boolean> {
  try {
    const settings = await loadSettings()
    const to = settings.notificationEmail
    if (!to) {
      warnOnce(
        'notification-email-missing',
        'No notification email configured (site_settings.notificationEmail / NOTIFICATION_EMAIL) — admin alert skipped.',
      )
      return false
    }

    const serviceLabel = clean(enquiry.serviceLabel) ?? 'General'
    const subject = `New enquiry ${enquiry.reference} — ${serviceLabel}`
    const adminUrl = `${getSiteUrl()}/admin/enquiries/${enquiry.id}`

    const fields: TemplateField[] = [
      { label: 'Reference', value: enquiry.reference },
      { label: 'Name', value: enquiry.name },
      { label: 'Phone', value: enquiry.phone },
      { label: 'Email', value: enquiry.email },
      { label: 'Service', value: serviceLabel },
      { label: 'Event date', value: enquiry.eventDate ? formatDateIST(enquiry.eventDate) : null },
      { label: 'City / Venue', value: enquiry.cityVenue },
      { label: 'Guests', value: enquiry.guestCount },
      { label: 'Budget range', value: enquiry.budgetRange },
      { label: 'Message', value: enquiry.message },
      { label: 'Source page', value: enquiry.sourcePage },
      { label: 'Submitted at', value: formatDateTimeIST(enquiry.createdAt) },
    ]

    const introHtml =
      `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;">` +
      `A new enquiry has been submitted on the website.</p>`

    const outroHtml =
      `<p style="margin:24px 0 0;">` +
      `<a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 22px;background:#171715;color:#F7F3EA;text-decoration:none;font-size:14px;letter-spacing:.04em;">View in Admin Panel</a>` +
      `</p>` +
      `<p style="margin:12px 0 0;font-size:13px;color:#6B655C;">${escapeHtml(adminUrl)}</p>`

    const html = wrapHtml(
      `New enquiry ${enquiry.reference}`,
      introHtml,
      renderFieldsHtml(fields),
      outroHtml,
    )
    const text =
      `A new enquiry has been submitted.\n\n${renderFieldsText(fields)}\n\n` +
      `View in Admin Panel: ${adminUrl}`

    return await dispatch({ to, subject, html, text, reference: enquiry.reference })
  } catch (err) {
    console.error(
      `[email] notifyAdmin failed ref=${enquiry.reference} ${err instanceof Error ? err.name : 'unknown error'}`,
    )
    return false
  }
}

/**
 * Acknowledge a customer's enquiry (steering.md §11, customer acknowledgement).
 * Sends only when the enquiry carries an email address. The contact window
 * comes from site_settings.enquiryAutoReplyDays. Never throws.
 */
export async function acknowledgeCustomer(enquiry: EnquiryNotificationData): Promise<boolean> {
  try {
    const to = clean(enquiry.email)
    if (!to) return false // No email provided — acknowledgement is skipped by design.

    const settings = await loadSettings()
    const days = settings.enquiryAutoReplyDays
    const windowText = days === 1 ? '1 working day' : `${days} working days`

    const subject = `We've received your enquiry — Mittal Events`

    // Summary of what they shared — only the fields they actually filled in.
    const summaryFields: TemplateField[] = [
      { label: 'Service', value: clean(enquiry.serviceLabel) },
      { label: 'Event date', value: enquiry.eventDate ? formatDateIST(enquiry.eventDate) : null },
      { label: 'City / Venue', value: enquiry.cityVenue },
      { label: 'Guests', value: enquiry.guestCount },
      { label: 'Budget range', value: enquiry.budgetRange },
      { label: 'Message', value: enquiry.message },
    ].filter(f => clean(f.value) !== null)

    const signatureParts = ['Mittal Events', settings.primaryPhone, settings.publicEmail]
      .filter((part): part is string => clean(part) !== null)
      .map(part => escapeHtml(part))
      .join(' · ')

    const introHtml =
      `<p style="margin:0 0 12px;font-size:15px;line-height:1.7;">` +
      `Dear ${escapeHtml(enquiry.name)}, thank you for writing to us. ` +
      `Your enquiry reference is <strong>${escapeHtml(enquiry.reference)}</strong>.</p>` +
      `<p style="margin:0 0 20px;font-size:15px;line-height:1.7;">` +
      `Our team will contact you on WhatsApp or phone within ${escapeHtml(windowText)}.</p>`

    const summaryHtml =
      summaryFields.length > 0
        ? `<p style="margin:0 0 10px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#AF8838;">What you shared</p>` +
          renderFieldsHtml(summaryFields)
        : ''

    const outroHtml =
      `<p style="margin:28px 0 0;font-size:14px;line-height:1.7;color:#2E2E2A;">` +
      `Warm regards,<br>${signatureParts}</p>`

    const html = wrapHtml(
      `We've received your enquiry`,
      introHtml,
      summaryHtml,
      outroHtml,
    )

    const textLines = [
      `Dear ${enquiry.name}, thank you for writing to us.`,
      `Your enquiry reference is ${enquiry.reference}.`,
      `Our team will contact you on WhatsApp or phone within ${windowText}.`,
    ]
    if (summaryFields.length > 0) {
      textLines.push('', 'What you shared:', renderFieldsText(summaryFields))
    }
    textLines.push(
      '',
      'Warm regards,',
      ['Mittal Events', settings.primaryPhone, settings.publicEmail]
        .filter((part): part is string => clean(part) !== null)
        .join(' · '),
    )

    return await dispatch({ to, subject, html, text: textLines.join('\n'), reference: enquiry.reference })
  } catch (err) {
    console.error(
      `[email] acknowledgeCustomer failed ref=${enquiry.reference} ${err instanceof Error ? err.name : 'unknown error'}`,
    )
    return false
  }
}
