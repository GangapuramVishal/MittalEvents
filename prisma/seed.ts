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
    icon: 'SpoonFork',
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
    name: 'Haldi Mehendi Sangeet',
    slug: 'haldi-mehendi-sangeet',
    tagline: 'Colour, music and joy before the big day.',
    shortDescription: 'Vibrant pre-wedding ceremonies planned with energy and precision.',
    description:
      'A festive sequence of ceremonies handled end-to-end so the family enjoys every moment of the run-up to the wedding.',
    icon: 'Palette',
    sortOrder: 2,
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
    sortOrder: 3,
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
    sortOrder: 4,
    seoTitle: 'Birthday Celebrations | Mittal Events',
    seoDescription: 'Birthday party planning in Hyderabad & Telangana. All ages, every theme.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Entertainment & Music', 'Venue Sourcing'],
  },
  {
    name: 'Housewarming',
    slug: 'housewarming',
    tagline: 'A new home, a new beginning.',
    shortDescription: 'Warm, welcoming housewarming ceremonies in your new space.',
    description:
      'Auspicious housewarming events coordinated with care — décor, rituals, catering and guest management.',
    icon: 'Home',
    sortOrder: 5,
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
    sortOrder: 6,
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
    sortOrder: 7,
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
    sortOrder: 8,
    seoTitle: 'Private Parties | Mittal Events',
    seoDescription: 'Private party planning in Hyderabad & Telangana.',
    capabilities: ['End-to-End Coordination', 'Thematic Decoration', 'Catering & Menu Design', 'Venue Sourcing'],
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
  // Home trust strip (4)
  { key: 'home.trust.1', page: 'home', label: 'Trust statement 1', type: 'TEXT', value: 'Hyderabad & Telangana' },
  { key: 'home.trust.2', page: 'home', label: 'Trust statement 2', type: 'TEXT', value: 'Destination Events on Request' },
  { key: 'home.trust.3', page: 'home', label: 'Trust statement 3', type: 'TEXT', value: 'End-to-End Coordination' },
  { key: 'home.trust.4', page: 'home', label: 'Trust statement 4', type: 'TEXT', value: 'Personalised Planning' },
  // Home process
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
  { key: 'about.values.heading', page: 'about', label: 'About values heading', type: 'TEXT', value: 'Why Mittal Events' },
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
        { number: '+919000000000', label: 'Secondary' },
      ]),
      whatsappNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      publicEmail: 'info@mittalevents.com',
      notificationEmail: 'info@mittalevents.com',
      addressLine: 'Laxmigudam, Ranga Reddy District',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500000',
      serviceArea: 'Hyderabad & Telangana. Destination events on request.',
      instagramUrl: 'https://instagram.com/mittalevents',
      facebookUrl: 'https://facebook.com/mittalevents',
      youtubeUrl: 'https://youtube.com/@mittalevents',
      whatsappDefaultMessage:
        'Hi Mittal Events, I would like to enquire about planning an event.',
      enquiryAutoReplyDays: 1,
      gaMeasurementId: null,
      gscVerification: null,
    },
    create: {
      id: 'singleton',
      primaryPhone: '+918499898889',
      phoneNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
        { number: '+919000000000', label: 'Secondary' },
      ]),
      whatsappNumbers: JSON.stringify([
        { number: '+918499898889', label: 'Primary' },
      ]),
      publicEmail: 'info@mittalevents.com',
      notificationEmail: 'info@mittalevents.com',
      addressLine: 'Laxmigudam, Ranga Reddy District',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500000',
      serviceArea: 'Hyderabad & Telangana. Destination events on request.',
      instagramUrl: 'https://instagram.com/mittalevents',
      facebookUrl: 'https://facebook.com/mittalevents',
      youtubeUrl: 'https://youtube.com/@mittalevents',
      whatsappDefaultMessage:
        'Hi Mittal Events, I would like to enquire about planning an event.',
      enquiryAutoReplyDays: 1,
      gaMeasurementId: null,
      gscVerification: null,
    },
  })

  // 4) Content blocks
  for (const cb of CONTENT_BLOCKS) {
    await prisma.contentBlock.upsert({
      where: { key: cb.key },
      update: {
        label: cb.label,
        type: cb.type as ContentBlockType,
        value: cb.value,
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