// import { defineConfig } from 'prisma/config'

// export default defineConfig({
//   db: {
//     url: process.env.DATABASE_URL,
//   },
// })

import { defineConfig, env } from 'prisma/config'

try {
  process.loadEnvFile()
} catch {}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DIRECT_URL'),
  },
})
