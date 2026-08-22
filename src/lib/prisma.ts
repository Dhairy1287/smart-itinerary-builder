import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    // Prisma 7 requires an adapter. Return a proxy that throws on use.
    console.warn('[Prisma] DATABASE_URL is not set. Database operations will fail.')
    return new Proxy({}, {
      get(target, prop) {
        if (prop === '$on' || prop === '$connect' || prop === '$disconnect') return () => Promise.resolve()
        return () => { throw new Error('DATABASE_URL is not set') }
      }
    }) as unknown as PrismaClient
  }

  const pool = new pg.Pool({ connectionString })
  const adapter = new PrismaPg(pool)

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
