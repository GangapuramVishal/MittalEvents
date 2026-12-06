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

  site: {
    url: 'https://mittalevents.in',
    name: 'Mittal Events',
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