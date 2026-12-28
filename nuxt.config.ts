import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

// Exact Supabase Storage hostname for @nuxt/image/IPX. The installed IPX
// version matches hostnames exactly (no wildcard support), so the previous
// '*.supabase.co' entry never matched and every remote Supabase image
// through the optimizer returned 403 IPX_FORBIDDEN_HOST. Derived from
// SUPABASE_URL so no project ref is hardcoded.
const supabaseHostname = (() => {
  try {
    return new URL(process.env.SUPABASE_URL ?? '').hostname
  } catch {
    return ''
  }
})()

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  devtools: {
    enabled: true,
  },

  modules: [
    '@nuxtjs/sitemap',
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxtjs/supabase',
  ],

  css: ['~/assets/css/main.css'],

  // lang="en" on <html> (REQ-022: Lighthouse html-has-lang audit).
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
    },
  },

  site: {
    url: 'https://mittalevents.in',
    name: 'Mittal Events',
  },

  // Public runtime config (REQ-019). Env wins; DB values (site_settings)
  // take precedence over these for ga/gsc at render time (REQ-020 loads GA4).
  runtimeConfig: {
    // Empty defaults stop @nuxtjs/supabase inlining build-time env values
    // into the Nitro bundle (Netlify secrets scan fails the build on that).
    // Real values come from NUXT_SUPABASE_SECRET_KEY / NUXT_SUPABASE_SERVICE_KEY at runtime.
    supabase: {
      secretKey: '',
      serviceKey: '',
    },
    public: {
      siteUrl: '',
      gaMeasurementId: '',
      gscVerification: '',
    },
  },

  sitemap: {
    // Dynamic, DB-driven sources (REQ-019): active services + portfolio.
    // Inactive/hidden rows are filtered server-side in each source handler.
    // 60s matches the public-page SWR rhythm (steering §14).
    cacheMaxAgeSeconds: 60,
    sources: [
      '/api/__sitemap__/services',
      '/api/__sitemap__/portfolio',
    ],
    // Admin, auth and the dev brand audit page must never be crawled/listed.
    exclude: [
      '/admin/**',
      '/auth/**',
      '/_/**',
      '/api/**',
    ],
  },

  routeRules: {
    '/': { swr: 60 },
    '/services/**': { swr: 60 },
    '/portfolio/**': { swr: 60 },
    '/admin/**': { ssr: false },
    '/api/admin/**': { cache: false },
    // Security headers on every response
    '**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; media-src 'self' https://*.supabase.co; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://mittalevents.in https://*.supabase.co; frame-src 'self' https://www.youtube.com https://player.vimeo.com https://instagram.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self';",
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      },
    },
  },

  image: {
    // Allowed domains for @nuxt/image — Supabase Storage bucket. IPX v4
    // requires exact hostnames, hence the env-derived entry above.
    domains: [...(supabaseHostname ? [supabaseHostname] : []), '*.supabase.co'],
  },

  fonts: {
    families: [
      { name: 'Playfair Display', provider: 'google', global: true },
      { name: 'Inter', provider: 'google', global: true },
    ],
  },

  supabase: {
    redirect: false,
  },

  alias: {
    '~~/': rootDir,
    '@@/': rootDir,
    '#shared': rootDir + '/shared',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
  },
})