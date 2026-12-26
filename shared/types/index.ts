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
  mapEmbedUrl: string | null
  instagramUrl: string | null
  facebookUrl: string | null
  youtubeUrl: string | null
  whatsappDefaultMessage: string | null
  enquiryAutoReplyDays: number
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
  thumbnailUrl: string | null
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

/** A media library asset, as returned by the REQ-014 admin media APIs. */
export interface MediaAsset {
  id: string
  fileName: string
  storagePath: string
  url: string
  thumbUrl: string
  mimeType: string
  sizeBytes: number
  width: number | null
  height: number | null
  altText: string | null
  uploadedById: string | null
  createdAt: string
}

export type EnquiryStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'QUOTATION_SENT'
  | 'FINALISED'
  | 'COMPLETED'
  | 'LOST'

/** One row of the dashboard recent-enquiries table (REQ-015). */
export interface DashboardRecentEnquiry {
  id: string
  reference: string
  name: string
  status: EnquiryStatus
  /** ISO 8601 UTC timestamp; rendered in IST by the client. */
  createdAt: string
}

/** Dashboard payload, as returned by GET /api/admin/dashboard (REQ-015). */
export interface DashboardData {
  newEnquiriesToday: number
  totalEnquiries: number
  activeServices: number
  publishedPortfolioEvents: number
  recentEnquiries: DashboardRecentEnquiry[]
}

/** One row of the admin enquiries list (REQ-016). Dates are ISO 8601 UTC. */
export interface AdminEnquiryListItem {
  id: string
  reference: string
  name: string
  phone: string
  serviceLabel: string | null
  status: EnquiryStatus
  createdAt: string
}

/** One audit-trail entry on the admin enquiry detail page (REQ-016). */
export interface AdminEnquiryHistoryEntry {
  id: string
  status: EnquiryStatus
  note: string | null
  changedByName: string | null
  createdAt: string
}

/** Full enquiry detail for the admin panel (REQ-016). Dates are ISO 8601 UTC. */
export interface AdminEnquiryDetail {
  id: string
  reference: string
  kind: 'EVENT' | 'GENERAL'
  name: string
  phone: string
  email: string | null
  serviceLabel: string | null
  service: { id: string; name: string; slug: string } | null
  eventDate: string | null
  cityVenue: string | null
  guestCount: string | null
  budgetRange: string | null
  message: string | null
  sourcePage: string | null
  status: EnquiryStatus
  adminNotes: string | null
  createdAt: string
  updatedAt: string
  history: AdminEnquiryHistoryEntry[]
}

/** Admin capability row (REQ-017). */
export interface AdminCapability {
  id: string
  title: string
  description: string
  icon: string | null
  sortOrder: number
  isActive: boolean
}

/** Admin service list row (REQ-017). */
export interface AdminServiceListItem {
  id: string
  name: string
  slug: string
  heroImageUrl: string | null
  isActive: boolean
  sortOrder: number
  capabilityIds: string[]
}

/** Admin service detail for the edit form (REQ-017). */
export interface AdminServiceDetail {
  id: string
  name: string
  slug: string
  tagline: string | null
  shortDescription: string
  description: string
  icon: string | null
  heroImageUrl: string | null
  thumbnailUrl: string | null
  seoTitle: string | null
  seoDescription: string | null
  isActive: boolean
  sortOrder: number
  capabilityIds: string[]
}

/** Admin portfolio list row (REQ-017). */
export interface AdminPortfolioListItem {
  id: string
  title: string
  slug: string
  city: string | null
  coverImageUrl: string | null
  isFeatured: boolean
  isActive: boolean
  sortOrder: number
  service: { id: string; name: string; slug: string } | null
}

/** Admin portfolio detail for the edit form (REQ-017). eventDate is ISO 8601 UTC or null. */
export interface AdminPortfolioDetail {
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
  sortOrder: number
  images: PortfolioImage[]
}

/** Admin testimonial row (REQ-017). */
export interface AdminTestimonial {
  id: string
  customerName: string
  city: string | null
  eventType: string | null
  quote: string
  rating: number
  source: string | null
  isPublished: boolean
  sortOrder: number
}

/** Admin achievement row (REQ-017). */
export interface AdminAchievement {
  id: string
  label: string
  value: string
  suffix: string | null
  icon: string | null
  sortOrder: number
  isActive: boolean
}

/** Admin content-block row (REQ-017). */
export interface AdminContentBlock {
  key: string
  page: string
  label: string
  type: 'TEXT' | 'RICH_TEXT' | 'IMAGE_URL' | 'URL'
  value: string
  updatedAt: string
}

/** Current signed-in admin, as returned by GET /api/admin/me. */
export interface AdminMe {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'EDITOR'
}
