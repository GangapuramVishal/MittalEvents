import 'dotenv/config'
import { PrismaClient, ContentBlockType } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

const CAPABILITIES = [
  {
    title: 'End-to-End Coordination',
    description: 'Single point of contact from booking to the final celebration.',
    icon: 'CheckCircle',
    sortOrder: 1,
  },
  {
    title: 'Thematic Decoration',
    description: 'Concept-driven décor matched to every celebration style.',
    icon: 'Sparkles',
    sortOrder: 2,
  },
  {
    title: 'Photography & Videography',
    description: 'Discreet storytellers capturing every candid moment.',
    icon: 'Camera',
    sortOrder: 3,
  },
  {
    title: 'Catering & Menu Design',
    description: 'Curated menus built around your guests and occasion.',
    icon: 'UtensilsCrossed',
    sortOrder: 4,
  },
  {
    title: 'Entertainment & Music',
    description: 'Live acts and playlists that keep the energy high.',
    icon: 'Music',
    sortOrder: 5,
  },
  {
    title: 'Venue Sourcing',
    description: 'Finding the right space, from banquet halls to lawns.',
    icon: 'Building2',
    sortOrder: 6,
  },
]

const SERVICES = [
  {
    name: 'Weddings & Engagements',
    slug: 'weddings-engagements',
    tagline: 'Celebrate forever in one unforgettable day.',
    shortDescription:
      'Full-service wedding planning — décor, coordination, photography and catering — built around your story.',
    description:
      'From pre-wedding ceremonies to the final reception, we coordinate every detail so you can focus on the celebration. Every service maps to our core capabilities: coordination, decoration, photography, catering, entertainment and venue sourcing.',
    icon: 'Heart',
    sortOrder: 1,
    seoTitle: 'Weddings & Engagements | Mittal Events',
    seoDescription: 'Premium wedding planning in Hyderabad & Telangana. End-to-end coordination for your big day.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Photography & Videography', 'Catering & Menu Design', 'Entertainment & Music', 'Venue Sourcing'],
  },
  {
    name: 'Housewarming',
    slug: 'housewarming',
    tagline: 'A new home, a new beginning.',
    shortDescription: 'Warm, welcoming housewarming ceremonies in your new space.',
    description:
      'Auspicious housewarming events coordinated with care — décor, rituals, catering and guest management.',
    icon: 'Home',
    sortOrder: 2,
    seoTitle: 'Housewarming | Mittal Events',
    seoDescription: 'Housewarming ceremony planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Venue Sourcing'],
  },
  {
    name: 'Corporate Events',
    slug: 'corporate-events',
    tagline: 'Professional moments, flawlessly delivered.',
    shortDescription: 'Product launches, team outings and corporate celebrations.',
    description:
      'Corporate events run on precision. We handle branding, catering, audio-visual needs and on-the-day coordination.',
    icon: 'Briefcase',
    sortOrder: 3,
    seoTitle: 'Corporate Events | Mittal Events',
    seoDescription: 'Corporate event planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Entertainment & Music', 'Venue Sourcing'],
  },
  {
    name: 'Movie Promotions',
    slug: 'movie-promotions',
    tagline: 'A premiere worthy of the story.',
    shortDescription: 'Movie launch events and promotions designed to draw a crowd.',
    description:
      'High-visibility movie promotion events with stage design, media management, photography and crowd coordination.',
    icon: 'Film',
    sortOrder: 4,
    seoTitle: 'Movie Promotions | Mittal Events',
    seoDescription: 'Movie promotion event planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Entertainment & Music', 'Venue Sourcing'],
  },
  {
    name: 'Private Parties',
    slug: 'private-parties',
    tagline: 'Exclusive gatherings, privately curated.',
    shortDescription: 'Intimate private parties planned around your guest list.',
    description:
      'Discreet, premium private gatherings — anniversaries, reunions, milestone parties — curated with privacy and polish.',
    icon: 'User',
    sortOrder: 5,
    seoTitle: 'Private Parties | Mittal Events',
    seoDescription: 'Private party planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Venue Sourcing'],
  },
  {
    name: 'Haldi Mehendi Sangeet',
    slug: 'haldi-mehendi-sangeet',
    tagline: 'Colour, music and joy before the big day.',
    shortDescription: 'Vibrant pre-wedding ceremonies planned with energy and precision.',
    description:
      'A festive sequence of ceremonies handled end-to-end so the family enjoys every moment of the run-up to the wedding.',
    icon: 'Palette',
    sortOrder: 6,
    seoTitle: 'Haldi Mehendi Sangeet | Mittal Events',
    seoDescription: 'Pre-wedding ceremonies in Hyderabad & Telangana by Mittal Events.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Entertainment & Music'],
  },
  {
    name: 'Saree Functions',
    slug: 'saree-functions',
    tagline: 'Tradition, elegantly celebrated.',
    shortDescription: 'Graceful saree ceremonies with timeless décor and seamless coordination.',
    description:
      'Honouring tradition with a premium touch — saree functions curated for comfort, beauty and flow.',
    icon: 'Shirt',
    sortOrder: 7,
    seoTitle: 'Saree Functions | Mittal Events',
    seoDescription: 'Elegant saree ceremonies planned in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Venue Sourcing'],
  },
  {
    name: 'Birthday Celebrations',
    slug: 'birthday-celebrations',
    tagline: 'Another year, another reason to celebrate.',
    shortDescription: 'Birthday parties for all ages, planned with personality and polish.',
    description:
      'From milestone birthdays to intimate gatherings, we bring themes, cake-cutting, music and coordination together.',
    icon: 'Cake',
    sortOrder: 8,
    seoTitle: 'Birthday Celebrations | Mittal Events',
    seoDescription: 'Birthday party planning in Hyderabad & Telangana. All ages, every theme.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Entertainment & Music', 'Venue Sourcing'],
  },
  {
    name: 'Festival Celebrations',
    slug: 'festival-celebrations',
    tagline: 'Festivity, reimagined.',
    shortDescription: 'Community festivals and cultural celebrations at scale.',
    description:
      'Large-scale festival events with thematic décor, food stalls, performances and crowd management.',
    icon: 'Star',
    sortOrder: 9,
    seoTitle: 'Festival Celebrations | Mittal Events',
    seoDescription: 'Festival celebration planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Entertainment & Music', 'Catering & Menu Design', 'Venue Sourcing'],
  },
]

const CONTENT_BLOCKS = [
  // Home hero
  { key: 'home.hero.eyebrow', page: 'home', label: 'Eyebrow', type: 'TEXT', value: 'Hyderabad & Telangana · Destination Events on Request' },
  { key: 'home.hero.tagline', page: 'home', label: 'Tagline', type: 'TEXT', value: 'Every Occasion Deserves Extraordinary' },
  { key: 'home.hero.subheading', page: 'home', label: 'Subheading', type: 'TEXT', value: 'We plan, curate and celebrate moments that last a lifetime.' },
  { key: 'home.hero.primaryCta', page: 'home', label: 'Primary CTA', type: 'TEXT', value: 'Plan Your Event' },
  { key: 'home.hero.secondaryCta', page: 'home', label: 'Secondary CTA', type: 'TEXT', value: 'Explore Services' },
  // Hero background media (owner-approved 2026-12-12): image via MediaPicker,
  // optional direct .mp4/.webm background-video URL. Empty = ink gradient.
  { key: 'home.hero.imageUrl', page: 'home', label: 'Hero background image', type: 'IMAGE_URL', value: '' },
  { key: 'home.hero.imageAlt', page: 'home', label: 'Hero background image alt text', type: 'TEXT', value: '' },
  { key: 'home.hero.videoUrl', page: 'home', label: 'Hero background video URL (direct MP4/WebM, optional)', type: 'URL', value: '' },
  // Home trust strip (4)
  { key: 'home.trust.1', page: 'home', label: 'Trust statement 1', type: 'TEXT', value: 'Hyderabad & Telangana' },
  { key: 'home.trust.2', page: 'home', label: 'Trust statement 2', type: 'TEXT', value: 'Destination Events on Request' },
  { key: 'home.trust.3', page: 'home', label: 'Trust statement 3', type: 'TEXT', value: 'End-to-End Coordination' },
  { key: 'home.trust.4', page: 'home', label: 'Trust statement 4', type: 'TEXT', value: 'Personalised Planning' },
  // Home services section
  { key: 'home.services.eyebrow', page: 'home', label: 'Services eyebrow', type: 'TEXT', value: 'What We Do' },
  { key: 'home.services.heading', page: 'home', label: 'Services heading', type: 'TEXT', value: 'Signature Services' },
  // Services index page
  { key: 'services.index.eyebrow', page: 'services', label: 'Services eyebrow', type: 'TEXT', value: 'Our Offerings' },
  { key: 'services.index.heading', page: 'services', label: 'Services heading', type: 'TEXT', value: 'Our Services' },
  { key: 'services.index.intro', page: 'services', label: 'Services intro', type: 'TEXT', value: 'Every celebration is unique. We plan and execute each occasion end to end — from concept to the final celebration.' },
  // Home capabilities section
  { key: 'home.capabilities.eyebrow', page: 'home', label: 'Capabilities eyebrow', type: 'TEXT', value: 'What We Offer' },
  { key: 'home.capabilities.heading', page: 'home', label: 'Capabilities heading', type: 'TEXT', value: 'Our Capabilities' },
  // Home featured work section
  { key: 'home.featured.eyebrow', page: 'home', label: 'Featured work eyebrow', type: 'TEXT', value: 'Our Work' },
  { key: 'home.featured.heading', page: 'home', label: 'Featured work heading', type: 'TEXT', value: 'Featured Work' },
  // Home testimonials section
  { key: 'home.testimonials.eyebrow', page: 'home', label: 'Testimonials eyebrow', type: 'TEXT', value: 'Kind Words' },
  { key: 'home.testimonials.heading', page: 'home', label: 'Testimonials heading', type: 'TEXT', value: 'Testimonials' },
  // Home achievements section
  { key: 'home.achievements.eyebrow', page: 'home', label: 'Achievements eyebrow', type: 'TEXT', value: 'Milestones' },
  { key: 'home.achievements.heading', page: 'home', label: 'Achievements heading', type: 'TEXT', value: 'Achievements' },
  // Home process
  { key: 'home.process.eyebrow', page: 'home', label: 'Process eyebrow', type: 'TEXT', value: 'Process' },
  { key: 'home.process.heading', page: 'home', label: 'Process heading', type: 'TEXT', value: 'How We Work' },
  { key: 'home.process.step1.label', page: 'home', label: 'Step 1 label', type: 'TEXT', value: 'Enquire' },
  { key: 'home.process.step1.desc', page: 'home', label: 'Step 1 desc', type: 'TEXT', value: 'Tell us about your occasion.' },
  { key: 'home.process.step2.label', page: 'home', label: 'Step 2 label', type: 'TEXT', value: 'Consult' },
  { key: 'home.process.step2.desc', page: 'home', label: 'Step 2 desc', type: 'TEXT', value: 'We plan around your needs.' },
  { key: 'home.process.step3.label', page: 'home', label: 'Step 3 label', type: 'TEXT', value: 'Curate' },
  { key: 'home.process.step3.desc', page: 'home', label: 'Step 3 desc', type: 'TEXT', value: 'We bring it all together.' },
  { key: 'home.process.step4.label', page: 'home', label: 'Step 4 label', type: 'TEXT', value: 'Celebrate' },
  { key: 'home.process.step4.desc', page: 'home', label: 'Step 4 desc', type: 'TEXT', value: 'Your day, flawlessly.' },
  { key: 'home.process.cta', page: 'home', label: 'Process CTA', type: 'TEXT', value: 'Start Planning' },
  // Home CTA band
  { key: 'home.cta.heading', page: 'home', label: 'CTA heading', type: 'TEXT', value: "Let's plan something extraordinary" },
  { key: 'home.cta.primaryCta', page: 'home', label: 'CTA primary', type: 'TEXT', value: 'Plan Your Event' },
  // About
  { key: 'about.hero.heading', page: 'about', label: 'About hero heading', type: 'TEXT', value: 'Our Story' },
  { key: 'about.hero.subheading', page: 'about', label: 'About hero subheading', type: 'TEXT', value: 'Three friends. One dream. Every celebration, extraordinary.' },
  // About founders
  { key: 'about.founders.eyebrow', page: 'about', label: 'Founders eyebrow', type: 'TEXT', value: 'Meet Our Directors' },
  { key: 'about.founders.heading', page: 'about', label: 'Founders heading', type: 'TEXT', value: 'The People Behind Mittal Events' },
  { key: 'about.founder.yash.name', page: 'about', label: 'Founder Yash name', type: 'TEXT', value: 'Yash Mittal' },
  { key: 'about.founder.yash.role', page: 'about', label: 'Founder Yash role', type: 'TEXT', value: 'Founder & Director' },
  { key: 'about.founder.yash.email', page: 'about', label: 'Founder Yash email', type: 'TEXT', value: 'yash@themittalevents.com' },
  { key: 'about.founder.yash.story', page: 'about', label: 'Founder Yash story', type: 'RICH_TEXT', value: 'From our first late-night planning session to every celebration we\'ve crafted since, Yash brings the vision that turns ordinary moments into extraordinary memories. He believes that every event deserves a story worth telling.' },
  { key: 'about.founder.vishal.name', page: 'about', label: 'Founder Vishal name', type: 'TEXT', value: 'Vishal Mittal' },
  { key: 'about.founder.vishal.role', page: 'about', label: 'Founder Vishal role', type: 'TEXT', value: 'Director' },
  { key: 'about.founder.vishal.email', page: 'about', label: 'Founder Vishal email', type: 'TEXT', value: 'gvishal@themittalevents.com' },
  { key: 'about.founder.vishal.story', page: 'about', label: 'Founder Vishal story', type: 'RICH_TEXT', value: 'Vishal ensures every detail - from the first consultation to the final farewell - is executed with precision and heart. His commitment to flawless coordination means you can simply celebrate.' },
  { key: 'about.founder.kavya.name', page: 'about', label: 'Founder Kavya name', type: 'TEXT', value: 'Kavya Mittal' },
  { key: 'about.founder.kavya.role', page: 'about', label: 'Founder Kavya role', type: 'TEXT', value: 'Director' },
  { key: 'about.founder.kavya.email', page: 'about', label: 'Founder Kavya email', type: 'TEXT', value: 'kavya@themittalevents.com' },
  { key: 'about.founder.yash.image', page: 'about', label: 'Founder Yash image', type: 'IMAGE_URL', value: '' },
  { key: 'about.founder.vishal.image', page: 'about', label: 'Founder Vishal image', type: 'IMAGE_URL', value: '' },
  { key: 'about.founder.kavya.image', page: 'about', label: 'Founder Kavya image', type: 'IMAGE_URL', value: '' },
  // About values
  { key: 'about.values.heading', page: 'about', label: 'About values heading', type: 'TEXT', value: 'Why Mittal Events' },
  { key: 'about.values.eyebrow', page: 'about', label: 'About values eyebrow', type: 'TEXT', value: 'The Standard We Hold' },
  { key: 'about.values.intro', page: 'about', label: 'About values intro', type: 'TEXT', value: 'We don\'t just plan events. We craft celebrations that reflect who you are — with care, creativity, and an unwavering attention to every detail.' },
  { key: 'about.values.reason.1', page: 'about', label: 'About value reason 1', type: 'TEXT', value: 'End-to-End Coordination — one team, one vision, from concept to celebration' },
  { key: 'about.values.reason.2', page: 'about', label: 'About value reason 2', type: 'TEXT', value: 'Thematic Decoration — concept-driven design matched to your occasion' },
  { key: 'about.values.reason.3', page: 'about', label: 'About value reason 3', type: 'TEXT', value: 'Photography & Videography — discreet storytellers capturing every candid moment' },
  { key: 'about.values.reason.4', page: 'about', label: 'About value reason 4', type: 'TEXT', value: 'Catering & Menu Design — curated menus built around your guests and occasion' },
  { key: 'about.values.reason.5', page: 'about', label: 'About value reason 5', type: 'TEXT', value: 'Entertainment & Music — live acts and playlists that keep the energy high' },
  { key: 'about.values.reason.6', page: 'about', label: 'About value reason 6', type: 'TEXT', value: 'Venue Sourcing — finding the right space, from banquet halls to lawns' },
  // About capabilities recap
  { key: 'about.capabilities.eyebrow', page: 'about', label: 'About capabilities eyebrow', type: 'TEXT', value: 'What We Offer' },
  { key: 'about.capabilities.heading', page: 'about', label: 'About capabilities heading', type: 'TEXT', value: 'Our Capabilities' },
  { key: 'about.capabilities.intro', page: 'about', label: 'About capabilities intro', type: 'TEXT', value: 'From concept to celebration — coordination, decoration, photography, catering, entertainment and venue sourcing, all under one roof.' },
  { key: 'about.capabilities.linkLabel', page: 'about', label: 'About capabilities link label', type: 'TEXT', value: 'Explore All Services' },
  // Contact
  { key: 'contact.heading', page: 'contact', label: 'Contact heading', type: 'TEXT', value: 'Get in Touch' },
  { key: 'contact.note', page: 'contact', label: 'Contact note', type: 'TEXT', value: 'We will reach out on WhatsApp or phone within one working day.' },
  // Global footer
  { key: 'global.footer.tagline', page: 'global', label: 'Footer tagline', type: 'TEXT', value: 'Premium event planning in Hyderabad & Telangana.' },
  { key: 'global.footer.copyright', page: 'global', label: 'Footer copyright', type: 'TEXT', value: 'Mittal Events. All rights reserved.' },
  // Legal
  { key: 'legal.privacy.title', page: 'legal', label: 'Privacy title', type: 'TEXT', value: 'Privacy Policy' },
  { key: 'legal.privacy.body', page: 'legal', label: 'Privacy body', type: 'RICH_TEXT', value: 'Your privacy matters to us. This is draft copy pending client review.' },
  { key: 'legal.terms.title', page: 'legal', label: 'Terms title', type: 'TEXT', value: 'Terms of Service' },
  { key: 'legal.terms.body', page: 'legal', label: 'Terms body', type: 'RICH_TEXT', value: 'Terms and conditions governing your enquiry. Draft copy pending client review.' },
]

async function main() {
  // 1) Capabilities
    // 1) Capabilities
  const capabilityRows = []
  for (const cap of CAPABILITIES) {
    const existing = await prisma.capability.findFirst({
      where: { title: cap.title },
    })

    const row = existing
      ? await prisma.capability.update({
          where: { id: existing.id },
          data: {
            description: cap.description,
            icon: cap.icon,
            sortOrder: cap.sortOrder,
            isActive: true,
          },
        })
      : await prisma.capability.create({
          data: cap,
        })

    capabilityRows.push(row)
  }


  // 2) Services + capability mappings
  for (const svc of SERVICES) {
    const service = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {
        name: svc.name,
        tagline: svc.tagline,
        shortDescription: svc.shortDescription,
        description: svc.description,
        icon: svc.icon,
        seoTitle: svc.seoTitle,
        seoDescription: svc.seoDescription,
        isActive: true,
        sortOrder: svc.sortOrder,
      },
      create: {
        name: svc.name,
        slug: svc.slug,
        tagline: svc.tagline,
        shortDescription: svc.shortDescription,
        description: svc.description,
        icon: svc.icon,
        seoTitle: svc.seoTitle,
        seoDescription: svc.seoDescription,
        isActive: true,
        sortOrder: svc.sortOrder,
      },
    })

    const capabilityMap = Object.fromEntries(
      capabilityRows.map((c) => [c.title, c]),
    )
    for (const capTitle of svc.capabilities) {
      const cap = capabilityMap[capTitle]
      if (!cap) {
        throw new Error(`Capability "${capTitle}" not found for service ${svc.slug}`)
      }
      await prisma.serviceCapability.upsert({
        where: {
          serviceId_capabilityId: { serviceId: service.id, capabilityId: cap.id },
        },
        update: {},
        create: { serviceId: service.id, capabilityId: cap.id },
      })
    }
  }

  // 3) SiteSetting singleton (temporary values, flagged for client review)
  await prisma.siteSetting.upsert({
    where: { id: 'singleton' },
    update: {
      primaryPhone: '+918499898889',
      phoneNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      whatsappNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      publicEmail: 'info@themittalevents.com',
      notificationEmail: 'info@themittalevents.com',
      addressLine: 'Sri Venkateshwara Enclave, 8-3-457 AND 458 Shop 10, Srinagar Colony',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500073',
      serviceArea: 'Hyderabad & Telangana. Destination events on request.',
      instagramUrl: 'https://www.instagram.com/mittalevents.co/',
      facebookUrl: 'https://facebook.com/',
      youtubeUrl: 'https://youtube.com/',
      whatsappDefaultMessage:
        "Hi Mittal Events, I'd like to plan an event.",
      enquiryAutoReplyDays: 1,
      gaMeasurementId: null,
      gscVerification: null,
    },
    create: {
      id: 'singleton',
      primaryPhone: '+918499898889',
      phoneNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      whatsappNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      publicEmail: 'info@themittalevents.com',
      notificationEmail: 'info@themittalevents.com',
      addressLine: 'Sri Venkateshwara Enclave, 8-3-457 AND 458 Shop 10, Srinagar Colony',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500073',
      serviceArea: 'Hyderabad & Telangana. Destination events on request.',
      instagramUrl: 'https://www.instagram.com/mittalevents.co/',
      facebookUrl: 'https://facebook.com/',
      youtubeUrl: 'https://youtube.com/',
      whatsappDefaultMessage:
        "Hi Mittal Events, I'd like to plan an event.",
      enquiryAutoReplyDays: 1,
      gaMeasurementId: null,
      gscVerification: null,
    },
  })

  // 4) Content blocks. On re-seed only label/type are refreshed — the stored
  //    value is preserved so admin-entered copy/URLs (e.g. hero media set in
  //    Admin → Content) are never wiped by running the seed again.
  for (const cb of CONTENT_BLOCKS) {
    await prisma.contentBlock.upsert({
      where: { key: cb.key },
      update: {
        label: cb.label,
        type: cb.type as ContentBlockType,
      },
      create: {
        key: cb.key,
        page: cb.page,
        label: cb.label,
        type: cb.type as ContentBlockType,
        value: cb.value,
      },
    })
  }

  console.log('Seed complete:')
  console.log('  capabilities:', CAPABILITIES.length)
  console.log('  services:', SERVICES.length)
  console.log('  content blocks:', CONTENT_BLOCKS.length)
  console.log('  site setting: 1 (singleton)')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })