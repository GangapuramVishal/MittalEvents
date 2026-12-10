import type { EnquiryStatus } from '../types'

/**
 * Budget range constants for enquiry validation.
 * Used by the Zod schema and frontend components.
 */
export const BUDGET_RANGES = {
  RANGE_1: '1–3 lakh',
  RANGE_2: '3–5 lakh',
  RANGE_3: '5–10 lakh',
  RANGE_4: '10–25 lakh',
  RANGE_5: '25 lakh+',
} as const

export type BudgetRange = typeof BUDGET_RANGES[keyof typeof BUDGET_RANGES]

export const BUDGET_RANGE_VALUES: string[] = Object.values(BUDGET_RANGES)

/**
 * Enquiry lifecycle (REQ-016). Shared by the Zod schema, the admin API
 * transition guard, and the admin UI so the rules cannot drift apart.
 *
 * Forward flow: NEW → CONTACTED → QUOTATION_SENT → FINALISED → COMPLETED.
 * Any active status (NEW…FINALISED) may move to LOST. COMPLETED and LOST
 * are terminal. No arbitrary jumps.
 */
export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'NEW',
  'CONTACTED',
  'QUOTATION_SENT',
  'FINALISED',
  'COMPLETED',
  'LOST',
]

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUOTATION_SENT: 'Quotation Sent',
  FINALISED: 'Finalised',
  COMPLETED: 'Completed',
  LOST: 'Lost',
}

export const ENQUIRY_STATUS_TRANSITIONS: Record<EnquiryStatus, EnquiryStatus[]> = {
  NEW: ['CONTACTED', 'LOST'],
  CONTACTED: ['QUOTATION_SENT', 'LOST'],
  QUOTATION_SENT: ['FINALISED', 'LOST'],
  FINALISED: ['COMPLETED', 'LOST'],
  COMPLETED: [],
  LOST: [],
}

/** Statuses the admin UI offers as the next step from `status` (excl. itself). */
export function getAllowedEnquiryTransitions(status: EnquiryStatus): EnquiryStatus[] {
  return ENQUIRY_STATUS_TRANSITIONS[status] ?? []
}

export function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return typeof value === 'string' && (ENQUIRY_STATUSES as string[]).includes(value)
}