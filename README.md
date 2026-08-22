# GlobeTrotter — README

## Project Overview

GlobeTrotter is a production-quality, full-stack travel planning platform built with Next.js 16, TypeScript, PostgreSQL, and Prisma. It allows users to create multi-city trips, build day-wise itineraries, track budgets, share trips publicly, and discover global destinations.

---

## Main Features

- **Authentication** — Email/password signup, login, logout, forgot/reset password
- **Trip Management** — Create, edit, delete multi-city trips with cover images
- **Itinerary Builder** — Drag-and-drop city ordering, day-wise activity planning
- **Budget Tracking** — Log expenses by category, track vs budget with visual alerts
- **Calendar / Timeline View** — Day-by-day visual breakdown of your trip
- **City Search** — Search and filter 20+ seeded global cities
- **Activity Catalog** — Pre-seeded activities per city, add custom activities
- **Public Sharing** — Generate unique share links, read-only public view, copy trips
- **Saved Destinations** — Bookmark favorite cities
- **Admin Dashboard** — Analytics, user management (ADMIN role only)
- **Settings** — Profile update, password change, account deletion

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + CSS Variables |
| Database | PostgreSQL |
| ORM | Prisma v7 with PrismaPg adapter |
| Auth | NextAuth v5 (Auth.js) |
| File Upload | Local disk storage (dev) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | Lucide React |
| Validation | Zod |
| Forms | React Hook Form |
| Testing | Jest + React Testing Library |

---

## Project Structure

```
src/
  app/
    (auth)/           # login, signup, forgot-password, reset-password
    (public)/share/   # read-only public shared trip view
    admin/            # ADMIN-only analytics dashboard
    api/              # all REST API route handlers
      auth/           # register, forgot-password, reset-password, validate-reset-token
      cities/         # city search
      activities/     # activity catalog search
      trips/          # CRUD trips
        [tripId]/
          stops/      # CRUD trip stops + reorder
          activities/ # itinerary activities
          expenses/   # expense tracking
          budget/     # budget calculation endpoint
      share/          # generate/revoke share links
      saved-destinations/
      admin/          # analytics, user management
      upload/         # file upload handlers
    dashboard/        # user home
    trips/            # My Trips list + per-trip pages
      new/            # create trip form
      [tripId]/
        builder/      # itinerary builder
        budget/       # budget dashboard
        calendar/     # timeline view
    settings/         # profile & account settings
  lib/
    auth.ts           # NextAuth config
    prisma.ts         # PrismaClient singleton
    email.ts          # nodemailer email sending
    password.ts       # bcrypt helpers
    tokens.ts         # token utilities
    storage.ts        # file storage helpers
    utils.ts          # shared utilities
    validations.ts    # Zod schemas
    actions/          # Server Actions
    repositories/     # data access layer
    services/         # business logic
  components/
    ui/               # reusable UI components
prisma/
  schema.prisma       # complete Prisma schema
  seed.ts             # seed script (cities, activities, admin/demo users)
```

---

## Local Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- npm or pnpm

### 1. Clone and Install

```bash
git clone <repo-url>
cd smart-itinerary-builder
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/globetrotter
AUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAIL=admin@globetrotter.dev
ADMIN_PASSWORD=Admin@123
```

### 3. Run Database Migrations & Seed

```bash
# Push schema to database
npx prisma db push

# Regenerate Prisma client
npx prisma generate

# Seed cities, activities, and admin/demo users
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

### Default Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@globetrotter.dev | Admin@123 |
| Demo User | demo@globetrotter.dev | Demo@123 |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DIRECT_URL` | Optional | Direct DB URL (for Prisma migrations when using a proxy) |
| `AUTH_SECRET` | ✅ | Random secret for NextAuth JWT signing |
| `NEXTAUTH_URL` | ✅ | Full URL of your app |
| `ADMIN_EMAIL` | Optional | Seed admin email (default: admin@globetrotter.dev) |
| `ADMIN_PASSWORD` | Optional | Seed admin password (default: Admin@123) |
| `EMAIL_SERVER_HOST` | Optional | SMTP host for password reset emails |
| `EMAIL_SERVER_PORT` | Optional | SMTP port |
| `EMAIL_SERVER_USER` | Optional | SMTP username |
| `EMAIL_SERVER_PASSWORD` | Optional | SMTP password |
| `RESET_PASSWORD_FROM_EMAIL` | Optional | From address for reset emails |
| `NEXT_PUBLIC_APP_URL` | Optional | Public app URL (used in share links) |

---

## Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run Jest unit tests
npm run db:generate  # Regenerate Prisma Client
npm run db:push      # Push schema changes to database
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed database with example data
npm run db:studio    # Open Prisma Studio
```

---

## Production Build

```bash
npm run build
npm run start
```

---

## UI Reference

The application UI is based on the Excalidraw mockup at: https://link.excalidraw.com/l/65VNwvy7c4X/6CzbTgEeSr1

Key layout decisions:
- Top navigation bar with user avatar and actions
- Dashboard with stat cards, upcoming trips, and popular cities grid
- Trip cards with cover image, date range, destination count, budget
- Side-by-side builder with stop list (drag-and-drop) and activity form
- Budget page with overview cards and expense log table
- Full-width calendar/timeline view grouped by date

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `DATABASE_URL is not set` | Set DATABASE_URL in your .env.local file |
| Prisma adapter error | Run `npx prisma generate` then restart dev server |
| Auth errors | Ensure AUTH_SECRET is set and NEXTAUTH_URL matches your port |
| Seed fails | Ensure DATABASE_URL points to a running PostgreSQL instance |
