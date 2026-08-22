# GlobeTrotter — API Documentation

Base URL: `http://localhost:3000/api`

All protected routes require a valid NextAuth session cookie.

---

## Authentication

### POST /api/auth/register
Register a new user account.

**Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "SecurePass@1",
  "confirmPassword": "SecurePass@1"
}
```

**Response 201:**
```json
{ "success": true, "data": { "id": "...", "email": "jane@example.com" } }
```

---

### POST /api/auth/forgot-password
Send a password reset email.

**Body:** `{ "email": "jane@example.com" }`

**Response 200:** `{ "success": true }`

---

### POST /api/auth/reset-password
Reset password using a token.

**Body:** `{ "token": "...", "password": "NewPass@1", "confirmPassword": "NewPass@1" }`

**Response 200:** `{ "success": true }`

---

## Cities

### GET /api/cities
Search cities. Public (no auth required).

**Query Params:**
- `q` — search by name or country
- `popular=true` — filter popular cities only

**Response:**
```json
{ "success": true, "data": [{ "id": "...", "name": "Paris", "country": "France", "imageUrl": "..." }] }
```

---

## Activities

### GET /api/activities
Search activity catalog for a city.

**Query Params:**
- `cityId` (**required**)
- `q` — search by name
- `category` — filter by category

**Response:**
```json
{ "success": true, "data": [{ "id": "...", "name": "Eiffel Tower", "category": "Sightseeing", "costCents": 2500 }] }
```

---

## Trips

### GET /api/trips
Get all trips for the authenticated user.

**Auth:** Required

**Response:**
```json
{ "success": true, "data": [{ "id": "...", "name": "Europe Trip", "status": "PLANNING", "_count": { "stops": 3 } }] }
```

---

### POST /api/trips
Create a new trip.

**Auth:** Required

**Body (FormData):**
- `name` — trip name
- `startDate` — YYYY-MM-DD
- `endDate` — YYYY-MM-DD
- `description` — optional
- `currency` — 3-letter code (default: USD)
- `budgetAmount` — decimal (e.g. "2000.00")
- `coverImage` — file (optional)

**Response 201:**
```json
{ "success": true, "data": { "id": "...", "name": "Europe Trip" } }
```

---

### GET /api/trips/[tripId]
Get a single trip with all stops.

**Auth:** Required (must be owner)

---

### PUT /api/trips/[tripId]
Update trip details.

**Auth:** Required (must be owner)

---

### DELETE /api/trips/[tripId]
Delete a trip and all related data.

**Auth:** Required (must be owner)

---

## Trip Stops

### POST /api/trips/[tripId]/stops
Add a city stop to a trip.

**Body:** `{ "cityId": "...", "arrivalDate": "2026-05-01", "departureDate": "2026-05-05" }`

---

### PUT /api/trips/[tripId]/stops/[stopId]
Update a stop's dates.

**Body:** `{ "cityId": "...", "arrivalDate": "...", "departureDate": "..." }`

---

### DELETE /api/trips/[tripId]/stops/[stopId]
Delete a stop.

---

### POST /api/trips/[tripId]/stops/reorder
Reorder stops.

**Body:** `{ "order": [{ "id": "stopId1", "order": 0 }, { "id": "stopId2", "order": 1 }] }`

---

## Itinerary Activities

### GET /api/trips/[tripId]/activities
Get all itinerary activities for a trip.

**Auth:** Required

---

### POST /api/trips/[tripId]/activities
Add an activity to a stop.

**Body:**
```json
{
  "tripStopId": "...",
  "name": "Visit Eiffel Tower",
  "category": "Sightseeing",
  "date": "2026-05-02",
  "startTime": "10:00",
  "durationMinutes": 120,
  "costCents": 2500,
  "notes": "Book tickets in advance",
  "order": 0
}
```

---

### PUT /api/trips/[tripId]/activities/[activityId]
Update an itinerary activity.

---

### DELETE /api/trips/[tripId]/activities/[activityId]
Delete an itinerary activity.

---

## Expenses

### GET /api/trips/[tripId]/expenses
Get all expenses for a trip.

**Auth:** Required

---

### POST /api/trips/[tripId]/expenses
Add an expense.

**Body:**
```json
{
  "category": "Transport",
  "amountCents": 5000,
  "currency": "USD",
  "date": "2026-05-01",
  "notes": "Train Paris to Amsterdam"
}
```

---

### PUT /api/trips/[tripId]/expenses/[expenseId]
Update an expense.

---

### DELETE /api/trips/[tripId]/expenses/[expenseId]
Delete an expense.

---

## Budget

### GET /api/trips/[tripId]/budget
Get the budget summary for a trip.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalActivityCost": 15000,
    "totalExpenseCost": 25000,
    "estimatedTotal": 40000,
    "budget": 100000,
    "remaining": 60000,
    "expenseBreakdown": { "Transport": 10000, "Meals": 15000 }
  }
}
```

---

## Sharing

### POST /api/share
Generate a public share link for a trip.

**Auth:** Required (must be owner)

**Body:** `{ "tripId": "..." }`

**Response:**
```json
{ "success": true, "data": { "token": "abc123xyz..." } }
```

Share URL: `http://localhost:3000/share/{token}`

---

### GET /api/share/[token]
Get a publicly shared trip (no auth required).

---

### POST /api/share/[token]/copy
Copy a shared trip to your account.

**Auth:** Required

**Response:**
```json
{ "success": true, "data": { "tripId": "new-trip-id" } }
```

---

## Saved Destinations

### GET /api/saved-destinations
Get user's saved cities.

**Auth:** Required

---

### POST /api/saved-destinations
Save a city as a destination.

**Body:** `{ "cityId": "..." }`

---

### DELETE /api/saved-destinations/[cityId]
Remove a saved destination.

---

## User Profile

### PUT /api/users/profile
Update profile.

**Body:** `{ "firstName": "Jane", "lastName": "Doe", "phone": "+1234567890", "city": "NYC", "country": "US" }`

---

### PUT /api/users/password
Change password.

**Body:** `{ "currentPassword": "...", "newPassword": "..." }`

---

### DELETE /api/users/delete
Delete account.

**Body:** `{ "confirmation": "DELETE" }`

---

## Admin

### GET /api/admin/analytics
Get platform analytics.

**Auth:** Required + ADMIN role

**Response:**
```json
{
  "success": true,
  "data": {
    "users": 150,
    "trips": 320,
    "recentUsers": [...],
    "recentTrips": [...],
    "popularCities": [...]
  }
}
```

---

### GET /api/admin/users
List all users.

**Auth:** Required + ADMIN role

**Query Params:** `q`, `page`, `limit`

---

## Error Responses

All errors follow:
```json
{ "error": "Human-readable error message" }
```

| Status | Meaning |
|---|---|
| 400 | Bad request / validation error |
| 401 | Not authenticated |
| 403 | Not authorized (e.g. not owner) |
| 404 | Resource not found |
| 500 | Internal server error |
