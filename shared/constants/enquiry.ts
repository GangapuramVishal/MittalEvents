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