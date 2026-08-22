import 'dotenv/config'
import { defineConfig } from 'prisma/config'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? ''

// Prisma v7 configuration
// In v7, datasource URL must be defined here (not in schema.prisma)
export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: connectionString,
  },
})
