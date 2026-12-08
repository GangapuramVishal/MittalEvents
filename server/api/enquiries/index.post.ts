import { prisma } from '../../utils/prisma'
import { acknowledgeCustomer, notifyAdmin } from '../../utils/email'
import { createError, setResponseStatus } from 'h3'
import { enquirySchema } from '../../../shared/schemas/enquiry'
import type { z } from 'zod'

type EnquiryData = z.infer<typeof enquirySchema>

/**
 * POST /api/enquiries
 *
 * Submit an enquiry form with Zod validation, rate limiting,
 * honeypot spam protection, and optional Cloudflare Turnstile.
 *
 * Success: 201 Created { success: true, data: { reference, id } }
 * Invalid: 400 with first Zod error message
 * Honeypot: silently ignored (no DB write)
 */
export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)

    // --- Honeypot early check ---
    // If the honeypot field is filled in, silently ignore (no DB write).
    const honeypot = (body as any)?.honeypot || ''
    if (honeypot.trim() !== '') {
      // Silently return success — no record created, no error leaked
      setResponseStatus(event, 201)
      return { success: true, data: { reference: '', id: '' } }
    }

    // --- Zod validation ---
    const parsed = enquirySchema.safeParse(body)
    if (!parsed.success) {
      // Return first Zod error message as 400
      throw createError({
        statusCode: 400,
        statusMessage: parsed.error.issues[0]?.message ?? 'Invalid request data',
      })
    }

    const data: EnquiryData = parsed.data

    // --- Rate limiting using Nitro useStorage (cache) ---
    // 5 per 10 minutes + 20 per day per IP
    const ip = getIp(event)
    const tenMinKey = `enquiry_10min_${ip}`
    const dayKey = `enquiry_day_${Math.floor(Date.now() / 86400000)}`

    const tenMinCount = (await useStorage('cache').getItem<number>(tenMinKey)) ?? 0
    if (tenMinCount >= 5) {
      throw createError({
        statusCode: 429,
        statusMessage: 'Rate limit exceeded: 5 enquiries per 10 minutes.',
      })
    }
    await useStorage('cache').setItem(tenMinKey, tenMinCount + 1, { ttl: 600 })

    const dayCount = (await useStorage('cache').getItem<number>(dayKey)) ?? 0
    if (dayCount >= 20) {
      throw createError({
        statusCode: 429,
        statusMessage: 'Rate limit exceeded: 20 enquiries per day.',
      })
    }
    await useStorage('cache').setItem(dayKey, dayCount + 1, { ttl: 86400 })

    // --- Optional Cloudflare Turnstile verification ---
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
    const turnstileToken = (body as any)?.cfTurnstileToken

    if (turnstileSecret && turnstileToken) {
      const turnstileResp = await fetch(
        'https://challenges.cloudflare.com/v2/verify',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: turnstileToken,
          }),
        },
      )

      const turnstileData = (await turnstileResp.json()) as { success: boolean }
      if (!turnstileData.success) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Turnstile verification failed.',
        })
      }
    }

    // --- Resolve service: prefer explicit serviceId (cuid), else slug lookup ---
    let resolvedServiceId: string | null = null
    let resolvedServiceLabel: string | null = null

    const serviceLabelFromInput =
      (typeof data.serviceLabel === 'string' && data.serviceLabel.trim())
        ? data.serviceLabel.trim()
        : null

    if (data.serviceId) {
      resolvedServiceId = data.serviceId
      resolvedServiceLabel = serviceLabelFromInput
    } else if (data.service) {
      const service = await prisma.service.findUnique({
        where: { slug: data.service },
        select: { id: true, name: true },
      })
      if (service) {
        resolvedServiceId = service.id
        resolvedServiceLabel = serviceLabelFromInput || service.name
      } else {
        resolvedServiceLabel = serviceLabelFromInput
      }
    } else {
      resolvedServiceLabel = serviceLabelFromInput
    }

    // --- Create Enquiry with reference ME-YYYY-0001 (retry once on collision) ---
    const year = new Date().getFullYear()

    const createEnquiry = async (ref: string) =>
      prisma.$transaction(async tx => {
        const created = await tx.enquiry.create({
          data: {
            reference: ref,
            kind: data.kind === 'GENERAL' ? 'GENERAL' : 'EVENT',
            name: data.name,
            phone: data.phone,
            email: data.email,
            serviceId: resolvedServiceId ?? undefined,
            serviceLabel: resolvedServiceLabel ?? undefined,
            eventDate: data.eventDate ? new Date(data.eventDate) : undefined,
            cityVenue: data.cityVenue,
            guestCount: data.guestCount ?? undefined,
            budgetRange: data.budgetRange ?? undefined,
            message: data.message || undefined,
            sourcePage: 'enquire',
            status: 'NEW',
          },
        })

        // Initial status history entry (no changedBy for public submissions)
        await tx.enquiryStatusHistory.create({
          data: {
            enquiryId: created.id,
            status: 'NEW',
          },
        })

        return created
      })

    const nextReference = async () => {
      const yearCount = await prisma.enquiry.count({
        where: {
          reference: {
            startsWith: `ME-${year}-`,
          },
        },
      })
      return `ME-${year}-${(yearCount + 1).toString().padStart(4, '0')}`
    }

    let reference = await nextReference()
    let enquiry

    try {
      enquiry = await createEnquiry(reference)
    } catch (error: any) {
      // Retry once on unique-constraint (P2002) collision for reference
      if (error?.code === 'P2002' && String(error?.meta?.target ?? '').includes('reference')) {
        reference = await nextReference()
        enquiry = await createEnquiry(reference)
      } else {
        throw error
      }
    }

    // --- Email notifications (REQ-011) ---
    // Runs only AFTER the DB commit above. Both helpers fail soft (they log
    // and return false instead of throwing); the outer try/catch is a second
    // safety net so a mail outage can never block or fail the 201 response.
    try {
      const enquiryForEmail = {
        id: enquiry.id,
        reference,
        name: enquiry.name,
        phone: enquiry.phone,
        email: enquiry.email,
        serviceLabel: enquiry.serviceLabel,
        eventDate: enquiry.eventDate,
        cityVenue: enquiry.cityVenue,
        guestCount: enquiry.guestCount,
        budgetRange: enquiry.budgetRange,
        message: enquiry.message,
        sourcePage: enquiry.sourcePage,
        createdAt: enquiry.createdAt,
      }
      await Promise.allSettled([
        notifyAdmin(enquiryForEmail),
        acknowledgeCustomer(enquiryForEmail),
      ])
    } catch (emailError) {
      console.error(
        '[email] notification dispatch failed',
        emailError instanceof Error ? emailError.name : 'unknown error',
      )
    }

    // --- Return 201 Created ---
    setResponseStatus(event, 201)
    return {
      success: true,
      data: {
        reference,
        id: enquiry.id,
      },
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[API] /api/enquiries', error)
    throw createError({ statusCode: 500, statusMessage: 'An unexpected error occurred' })
  }
})

/** Helper: extract client IP from event */
function getIp(event: any): string {
  const reqHeaders = event.node?.req?.headers ?? {}
  const xForwardedFor = reqHeaders['x-forwarded-for'] as string | undefined
  const cfConnectingIp = reqHeaders['cf-connecting-ip'] as string | undefined

  if (cfConnectingIp) return cfConnectingIp
  if (xForwardedFor) return xForwardedFor.split(',')[0]?.trim() || '127.0.0.1'
  return (event.node?.req?.socket as any)?.remoteAddress || '127.0.0.1'
}