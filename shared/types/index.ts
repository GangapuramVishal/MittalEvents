export interface PhoneRef {
  number: string
  label: string
}

export interface SiteSetting {
  id: string
  businessName: string
  tagline: string
  primaryPhone: string | null
  phoneNumbers: PhoneRef[] | null
  whatsappNumbers: PhoneRef[] | null
  publicEmail: string | null
  notificationEmail: string | null
  addressLine: string | null
  city: string | null
  state: string | null
  pincode: string | null
  serviceArea: string | null
  whatsappDefaultMessage: string | null
  gaMeasurementId: string | null
  gscVerification: string | null
}

export interface ServiceSummary {
  id: string
  name: string
  slug: string
  tagline: string | null
  shortDescription: string | null
  icon: string | null
  sortOrder: number
}

export interface CapabilitySummary {
  id: string
  title: string
  description: string
  icon: string | null
  sortOrder: number
}

export interface PortfolioServiceSummary {
  id: string
  name: string
  slug: string
}

export interface PortfolioEventSummary {
  id: string
  title: string
  slug: string
  city: string | null
  eventDate?: string | null
  coverImageUrl: string | null
  isFeatured: boolean
  service: PortfolioServiceSummary | null
}

export interface PortfolioImage {
  id: string
  url: string
  thumbUrl: string | null
  caption: string | null
  kind: 'IMAGE' | 'VIDEO_EMBED'
  videoProvider: string | null
  videoId: string | null
  sortOrder: number
}

export interface PortfolioEventDetail {
  id: string
  title: string
  slug: string
  serviceId: string | null
  city: string | null
  eventDate: string | null
  summary: string | null
  description: string | null
  coverImageUrl: string | null
  isFeatured: boolean
  isActive: boolean
  service: PortfolioServiceSummary | null
  images: PortfolioImage[]
}

export interface Achievement {
  id: string
  label: string
  value: string
  suffix: string | null
  icon: string | null
  sortOrder: number
}

export interface Testimonial {
  id: string
  customerName: string
  city: string | null
  eventType: string | null
  quote: string
  rating: number
  source: string | null
}

export interface ServiceCapabilityMapping {
  id: string
  title: string
  description: string
  icon: string | null
}

export interface ServiceDetail {
  id: string
  name: string
  slug: string
  tagline: string | null
  shortDescription: string | null
  description: string
  icon: string | null
  heroImageUrl: string | null
  seoTitle: string | null
  seoDescription: string | null
  capabilities: ServiceCapabilityMapping[]
}

export interface ContentBlockData {
  label: string
  type: string
  value: string
}

export type ContentBlockMap = Record<string, ContentBlockData>

/** Current signed-in admin, as returned by GET /api/admin/me. */
export interface AdminMe {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'EDITOR'
}
