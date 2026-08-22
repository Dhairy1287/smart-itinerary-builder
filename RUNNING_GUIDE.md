# GlobeTrotter — Running Guide

This guide provides exact step-by-step instructions to set up and run GlobeTrotter locally.

---

## Prerequisites

| Requirement | Minimum Version |
|---|---|
| Node.js | 20.x or higher |
| npm | 10.x or higher |
| PostgreSQL | 15.x or higher |

---

## 1. Repository Setup

```bash
# Clone the repository
git clone <repo-url>
cd smart-itinerary-builder

# Install dependencies
npm install
```

---

## 2. Environment Configuration

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

```env
# === REQUIRED ===

# PostgreSQL connection string
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/globetrotter

# NextAuth secret — generate with: openssl rand -base64 32
AUTH_SECRET=your-random-secret-here
NEXTAUTH_URL=http://localhost:3000

# === OPTIONAL: Seed credentials ===
ADMIN_EMAIL=admin@globetrotter.dev
ADMIN_PASSWORD=Admin@123

# === OPTIONAL: Email (for password reset) ===
# If not set, reset links will be printed to the console
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your@email.com
EMAIL_SERVER_PASSWORD=your-smtp-password
RESET_PASSWORD_FROM_EMAIL=noreply@globetrotter.dev

# === OPTIONAL ===
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 3. Database Setup

### Create the database

```sql
-- In psql or pgAdmin
CREATE DATABASE globetrotter;
```

### Apply schema

```bash
npx prisma db push
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Seed example data

```bash
npm run db:seed
```

This seeds:
- **20 cities** (Paris, Tokyo, London, Bali, etc.)
- **Activities per city** (Eiffel Tower, Shibuya Crossing, etc.)
- **Admin user** — admin@globetrotter.dev / Admin@123 (or from env vars)
- **Demo user** — demo@globetrotter.dev / Demo@123

---

## 4. Start Development Server

```bash
npm run dev
```

- **App URL**: http://localhost:3000
- **Prisma Studio**: `npm run db:studio` → http://localhost:5555

---

## 5. Default Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@globetrotter.dev | Admin@123 |
| Demo User | demo@globetrotter.dev | Demo@123 |

---

## 6. Feature Verification Checklist

### Authentication
- [ ] Sign up at `/signup`
- [ ] Log in at `/login`
- [ ] Log out via the top-right menu
- [ ] Forgot password at `/forgot-password` (check console for reset link in dev)

### Dashboard
- [ ] Visit `/dashboard` after login
- [ ] See personalized welcome message
- [ ] See upcoming/recent trips (or empty state)
- [ ] See popular cities grid

### Trip Management
- [ ] Create a new trip at `/trips/new`
- [ ] View all trips at `/trips`
- [ ] Edit a trip (click Edit on trip card)
- [ ] Delete a trip (click Delete, confirm dialog)

### Itinerary Builder
- [ ] Open builder at `/trips/[tripId]/builder`
- [ ] Search and add a city as a stop
- [ ] Set arrival/departure dates for each stop
- [ ] Drag stops to reorder
- [ ] Add activities to a stop (name, date, time, category)
- [ ] Delete an activity

### Budget
- [ ] Open budget at `/trips/[tripId]/budget`
- [ ] Add an expense (category, amount, date)
- [ ] See overview: total, budget, remaining
- [ ] See expense log table

### Calendar / Timeline
- [ ] Open timeline at `/trips/[tripId]/calendar`
- [ ] See activities grouped by day

### City Search
- [ ] Search cities at the dashboard or via API `/api/cities?q=paris`

### Public Sharing
- [ ] In the builder, click Share to generate a link
- [ ] Open the share URL `/share/[token]` in incognito — read-only view
- [ ] Click "Copy Trip" (requires login)

### Admin Dashboard
- [ ] Log in as admin@globetrotter.dev
- [ ] Visit `/admin`
- [ ] See user count, trip count, popular cities

### Settings
- [ ] Visit `/settings`
- [ ] Update profile info
- [ ] Change password

---

## 7. Production Build

```bash
npm run build
npm run start
```

---

## 8. Run Tests

```bash
npm run test          # Unit tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

---

## 9. Reset Database

```bash
# Drop and recreate schema
npx prisma db push --force-reset

# Re-seed
npm run db:seed
```

---

## 10. Common Errors

| Error | Solution |
|---|---|
| `Error: DATABASE_URL is not set` | Add DATABASE_URL to .env.local |
| `PrismaClientInitializationError` | Run `npx prisma generate` |
| Auth redirect loop | Ensure NEXTAUTH_URL matches your server port |
| Seed fails with "already exists" | Run `npx prisma db push --force-reset` then re-seed |
| Port 3000 already in use | Run `npm run dev -- -p 3001` |
| `useSearchParams() must be wrapped` | Ensure auth pages have `export const dynamic = 'force-dynamic'` |
