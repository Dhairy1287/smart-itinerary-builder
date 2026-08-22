/**
 * Prisma seed script — populates City records for GlobeTrotter
 * Run: npx ts-node prisma/seed.ts
 * Or via: npm run db:seed
 */

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? ''
const pool = new pg.Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0])

const cities = [
  {
    name: 'Paris',
    country: 'France',
    countryCode: 'FR',
    region: 'Île-de-France',
    latitude: 48.8566,
    longitude: 2.3522,
    imageUrl: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&q=80',
    description: 'The City of Light, home to the Eiffel Tower, world-class cuisine, and iconic art museums.',
    timezone: 'Europe/Paris',
    popular: true,
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    region: 'Kantō',
    latitude: 35.6762,
    longitude: 139.6503,
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    description: 'A dazzling blend of ultra-modern and traditional, from neon-lit skyscrapers to historic temples.',
    timezone: 'Asia/Tokyo',
    popular: true,
  },
  {
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    region: 'New York State',
    latitude: 40.7128,
    longitude: -74.006,
    imageUrl: 'https://images.unsplash.com/photo-1546436836-07a91091f160?w=800&q=80',
    description: 'The city that never sleeps — iconic skyline, Central Park, Broadway, and endless culture.',
    timezone: 'America/New_York',
    popular: true,
  },
  {
    name: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    region: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80',
    description: 'Historic capital with royal palaces, world-class museums, vibrant markets, and the River Thames.',
    timezone: 'Europe/London',
    popular: true,
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    countryCode: 'ID',
    region: 'Bali',
    latitude: -8.3405,
    longitude: 115.092,
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    description: 'Island of gods with terraced rice paddies, Hindu temples, surf beaches, and lush jungles.',
    timezone: 'Asia/Makassar',
    popular: true,
  },
  {
    name: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    region: 'New South Wales',
    latitude: -33.8688,
    longitude: 151.2093,
    imageUrl: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&q=80',
    description: 'Iconic Opera House, Bondi Beach, and a spectacular harbour in a sun-drenched coastal city.',
    timezone: 'Australia/Sydney',
    popular: true,
  },
  {
    name: 'Barcelona',
    country: 'Spain',
    countryCode: 'ES',
    region: 'Catalonia',
    latitude: 41.3851,
    longitude: 2.1734,
    imageUrl: 'https://images.unsplash.com/photo-1562883676-8c7feb83f09b?w=800&q=80',
    description: 'Gaudí architecture, vibrant La Rambla, stunning beaches, and electric nightlife.',
    timezone: 'Europe/Madrid',
    popular: true,
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    region: 'Dubai',
    latitude: 25.2048,
    longitude: 55.2708,
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
    description: 'Futuristic skyline with the Burj Khalifa, luxury shopping, desert safaris, and golden beaches.',
    timezone: 'Asia/Dubai',
    popular: true,
  },
  {
    name: 'Rome',
    country: 'Italy',
    countryCode: 'IT',
    region: 'Lazio',
    latitude: 41.9028,
    longitude: 12.4964,
    imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80',
    description: 'The Eternal City — Colosseum, Vatican, Trevi Fountain, and unparalleled culinary traditions.',
    timezone: 'Europe/Rome',
    popular: true,
  },
  {
    name: 'Santorini',
    country: 'Greece',
    countryCode: 'GR',
    region: 'South Aegean',
    latitude: 36.3932,
    longitude: 25.4615,
    imageUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80',
    description: 'Iconic whitewashed villages perched on volcanic cliffs above the stunning Aegean Sea.',
    timezone: 'Europe/Athens',
    popular: true,
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    countryCode: 'JP',
    region: 'Kansai',
    latitude: 35.0116,
    longitude: 135.7681,
    imageUrl: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80',
    description: 'Japan\'s cultural heart with thousands of classical temples, geisha districts, and bamboo forests.',
    timezone: 'Asia/Tokyo',
    popular: true,
  },
  {
    name: 'Amsterdam',
    country: 'Netherlands',
    countryCode: 'NL',
    region: 'North Holland',
    latitude: 52.3676,
    longitude: 4.9041,
    imageUrl: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5702?w=800&q=80',
    description: 'Historic canals, world-famous museums, cycling culture, and charming 17th-century architecture.',
    timezone: 'Europe/Amsterdam',
    popular: true,
  },
  {
    name: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    region: 'Central Region',
    latitude: 1.3521,
    longitude: 103.8198,
    imageUrl: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80',
    description: 'Garden City with futuristic architecture, hawker food culture, and seamless blend of East and West.',
    timezone: 'Asia/Singapore',
    popular: true,
  },
  {
    name: 'Istanbul',
    country: 'Turkey',
    countryCode: 'TR',
    region: 'Marmara',
    latitude: 41.0082,
    longitude: 28.9784,
    imageUrl: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80',
    description: 'Where East meets West — magnificent mosques, Grand Bazaar, and Bosphorus strait views.',
    timezone: 'Europe/Istanbul',
    popular: true,
  },
  {
    name: 'Maldives',
    country: 'Maldives',
    countryCode: 'MV',
    region: 'South Asia',
    latitude: 3.2028,
    longitude: 73.2207,
    imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80',
    description: 'Crystal-clear lagoons, overwater bungalows, and some of the world\'s best coral reefs.',
    timezone: 'Indian/Maldives',
    popular: true,
  },
  {
    name: 'New Zealand',
    country: 'New Zealand',
    countryCode: 'NZ',
    region: 'Oceania',
    latitude: -40.9006,
    longitude: 174.886,
    imageUrl: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800&q=80',
    description: 'Dramatic fjords, volcanic landscapes, Maori culture, and adventure sports in Middle-earth.',
    timezone: 'Pacific/Auckland',
    popular: false,
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    countryCode: 'ZA',
    region: 'Western Cape',
    latitude: -33.9249,
    longitude: 18.4241,
    imageUrl: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=800&q=80',
    description: 'Table Mountain backdrop, stunning winelands, vibrant waterfront, and pristine beaches.',
    timezone: 'Africa/Johannesburg',
    popular: false,
  },
  {
    name: 'Machu Picchu',
    country: 'Peru',
    countryCode: 'PE',
    region: 'Cusco',
    latitude: -13.1631,
    longitude: -72.545,
    imageUrl: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800&q=80',
    description: 'The Lost City of the Incas — ancient citadel set high in the Andes mountains.',
    timezone: 'America/Lima',
    popular: false,
  },
  {
    name: 'Prague',
    country: 'Czech Republic',
    countryCode: 'CZ',
    region: 'Bohemia',
    latitude: 50.0755,
    longitude: 14.4378,
    imageUrl: 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=800&q=80',
    description: 'Fairy-tale capital with medieval Old Town, stunning castle, and vibrant beer culture.',
    timezone: 'Europe/Prague',
    popular: false,
  },
  {
    name: 'Bangkok',
    country: 'Thailand',
    countryCode: 'TH',
    region: 'Central Thailand',
    latitude: 13.7563,
    longitude: 100.5018,
    imageUrl: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=800&q=80',
    description: 'Vibrant street life, ornate shrines, floating markets, and incredible street food scene.',
    timezone: 'Asia/Bangkok',
    popular: true,
  },
]

async function main() {
  console.log('🌍 Seeding cities...')

  for (const city of cities) {
    await prisma.city.upsert({
      where: {
        name_countryCode: {
          name: city.name,
          countryCode: city.countryCode,
        },
      },
      update: city,
      create: city,
    })
  }

  console.log(`✅ Seeded ${cities.length} cities`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
