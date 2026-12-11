import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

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
  },

  image: {
    // Allowed domains for @nuutjs/image — Supabase Storage bucket
    domains: ['*.supabase.co'],
  },

  fonts: {
    families: [
      { name: 'Cormorant Garamond', provider: 'google', global: true },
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