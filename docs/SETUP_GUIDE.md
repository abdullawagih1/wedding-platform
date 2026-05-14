# Wedding Platform — Complete Setup & Deployment Guide

## Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or use Docker)
- npm or pnpm

---

## 🚀 Quick Start (Local — 5 minutes)

### 1. Clone and install

```bash
git clone https://github.com/your-org/wedding-platform.git
cd wedding-platform

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL, JWT_SECRET, ANTHROPIC_API_KEY

# Frontend
cd ../frontend
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Start database (Docker)

```bash
# From project root
docker-compose up postgres redis -d

# Wait ~5 seconds for postgres to be ready
```

### 4. Run database migrations

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
```

Seed output will print invite URLs like:
```
Sarah Johnson: http://localhost:3000/invite/demo-sarah-johnson
Admin login: owner@example.com / demo1234
```

### 5. Start servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev
# → Running on http://localhost:4000

# Terminal 2 — Frontend
cd frontend && npm run dev
# → Running on http://localhost:3000
```

### 6. Test it

1. Open an invite URL from the seed output
2. Go through the full experience
3. Submit RSVP
4. Visit http://localhost:3000/admin → log in with seeded credentials

---

## 🐳 Docker Compose (Full stack)

```bash
# Build and start everything
docker-compose up --build

# Stop
docker-compose down

# Reset DB
docker-compose down -v && docker-compose up --build
```

---

## ☁️ Production Deployment

### Frontend → Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://your-api.railway.app/api
```

### Backend → Railway

1. Go to https://railway.app → New Project → Deploy from GitHub
2. Select `backend/` as the root directory
3. Set environment variables:
   ```
   DATABASE_URL       = (Railway Postgres connection string)
   JWT_SECRET         = (generate with: openssl rand -hex 64)
   ANTHROPIC_API_KEY  = sk-ant-...
   FRONTEND_URL       = https://your-app.vercel.app
   CLOUDINARY_*       = (from cloudinary.com dashboard)
   NODE_ENV           = production
   ```
4. Railway auto-deploys on push

### Database → Neon (Serverless Postgres)

1. Create account at https://neon.tech
2. Create new project → copy connection string
3. Set as `DATABASE_URL` in Railway
4. Run migration: `npx prisma migrate deploy`

---

## 📦 Creating Your First Real Event

### Via API (cURL)

```bash
# 1. Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"yourpassword"}'

# Save the token from response

# 2. Create event
curl -X POST http://localhost:4000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "ahmed-fatima-2026",
    "password": "admin123",
    "brideName": "Fatima",
    "groomName": "Ahmed",
    "tagline": "Forever begins now",
    "eventDate": "2026-09-15T18:00:00.000Z",
    "venueName": "Grand Palace Hotel",
    "venueAddress": "123 Wedding St",
    "venueCity": "Cairo",
    "venueCountry": "Egypt",
    "mapLink": "https://maps.google.com/...",
    "theme": "ELEGANT",
    "locale": "AR"
  }'

# 3. Publish event
curl -X PATCH http://localhost:4000/api/events/ahmed-fatima-2026 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"isPublished": true}'

# 4. Add guests
curl -X POST http://localhost:4000/api/guests \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventSlug": "ahmed-fatima-2026",
    "name": "Khaled Mansour",
    "email": "khaled@example.com",
    "relation": "FRIEND",
    "language": "AR"
  }'
# Response includes inviteUrl — send this to the guest!

# 5. Bulk import from CSV
curl -X POST http://localhost:4000/api/guests/bulk \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventSlug": "ahmed-fatima-2026",
    "guests": [
      {"name": "Sara Ali", "email": "sara@example.com", "relation": "FAMILY"},
      {"name": "Mohamed Hassan", "phone": "+201234567890", "relation": "FRIEND"}
    ]
  }'
```

### AI Story Generation

```bash
curl -X POST http://localhost:4000/api/ai/generate-story \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "brideName": "Fatima",
    "groomName": "Ahmed",
    "howTheyMet": "We met at a university library — both reaching for the same book",
    "sharedMoments": "Road trips, cooking disasters, 3am conversations",
    "proposalStory": "He proposed on the roof of the building where they first met",
    "tone": "romantic",
    "locale": "EN"
  }'
```

---

## 🔑 API Reference Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register owner account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/events` | Yes | List my events |
| POST | `/api/events` | Yes | Create event |
| PATCH | `/api/events/:slug` | Yes | Update/publish event |
| GET | `/api/guests/event/:slug` | Yes | List guests |
| POST | `/api/guests` | Yes | Add single guest |
| POST | `/api/guests/bulk` | Yes | Bulk import guests |
| GET | `/api/invite/:token` | No | Get personalised invite |
| POST | `/api/invite/:token/track` | No | Track screen view |
| GET | `/api/invite/:token/qr` | No | Get QR code |
| POST | `/api/rsvp` | No | Submit RSVP |
| GET | `/api/analytics/event/:slug` | Yes | Dashboard stats |
| POST | `/api/ai/generate-story` | Yes | AI story generation |
| POST | `/api/ai/guest-message` | Yes | AI guest message |
| POST | `/api/uploads/memory` | Yes | Upload memory image |

---

## 🗄️ Database Schema Summary

```sql
-- Key tables
events      -- One per couple, owns all configuration
guests      -- One per invited person, has unique invite_token
rsvp        -- One per guest (upsert allowed for MAYBE)
screen_events  -- Raw analytics events per screen
event_analytics  -- Aggregated stats per event
memories    -- Story moments/photos for the memories screen
```

---

## 🔒 Security Checklist

- [ ] Change `JWT_SECRET` to a 64-char random string
- [ ] Enable HTTPS (automatic on Vercel + Railway)
- [ ] Set `FRONTEND_URL` to your exact domain (CORS)
- [ ] Enable Prisma row-level security in Postgres (optional)
- [ ] Set up Cloudinary upload presets with size limits
- [ ] Add `helmet` CSP headers (already configured)
- [ ] Monitor rate limiting logs for abuse

---

## 🐛 Troubleshooting

**"Invitation not found"** — Check the invite token is correct, and the event's `isPublished` is `true`.

**CORS errors** — Make sure `FRONTEND_URL` in backend `.env` matches exactly where your frontend runs.

**Prisma errors** — Run `npx prisma generate` after any schema changes.

**QR code not loading** — The backend needs network access to generate QR codes. Check firewall rules in production.
