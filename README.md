# 💍 Wedding Platform

> A production-grade, SaaS-ready interactive wedding invitation platform.  
> Transform a static HTML file into a full multi-tenant product.

---

## What This Is

A complete system that delivers **personalised, story-driven wedding invitations** as interactive digital experiences — tracked, analytics-powered, and scalable.

**Not a template. A product.**

---

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────┐
│                        GUEST FLOW                           │
│                                                             │
│  Unique URL  →  Next.js PWA  →  12-screen experience        │
│  /invite/:token              →  RSVP (persisted)            │
└─────────────────────────────────────────────────────────────┘
                              │
                        REST API (Express)
                              │
               ┌──────────────┼──────────────┐
               │              │              │
          PostgreSQL        Redis      Anthropic AI
          (Prisma ORM)    (cache)    (story + logs)
               │
          Cloudinary
          (images)

┌─────────────────────────────────────────────────────────────┐
│                      OWNER FLOW                             │
│                                                             │
│  /admin  →  Create event  →  Add guests  →  View analytics  │
│             AI story gen     CSV import     RSVP tracking   │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
wedding-platform/
├── frontend/                    # Next.js 14 PWA
│   └── src/
│       ├── app/
│       │   ├── invite/[token]/  # Guest experience
│       │   └── admin/           # Owner dashboard
│       ├── components/
│       │   └── screens/         # 12 screen components
│       ├── store/               # Zustand state
│       ├── lib/                 # API client
│       └── types/               # TypeScript types
│
├── backend/                     # Express + Prisma API
│   └── src/
│       ├── routes/              # 8 route modules
│       ├── controllers/         # Request handlers
│       ├── services/            # Business logic
│       │   ├── personalisationService.ts
│       │   ├── analyticsService.ts
│       │   └── aiService.ts
│       ├── middleware/          # Auth, rate limiting, validation
│       └── prisma/schema.prisma # Full DB schema
│
├── docs/
│   ├── SETUP_GUIDE.md           # Complete setup instructions
│   └── SAAS_ROADMAP.md          # Path to SaaS product
│
└── docker-compose.yml           # Full stack local dev
```

---

## Key Features

| Feature | Status |
|---------|--------|
| 12-screen interactive invite experience | ✅ |
| Unique invite token per guest | ✅ |
| Guest name personalisation | ✅ |
| Relation-based flow (friend/family/colleague) | ✅ |
| Real QR code generation | ✅ |
| RSVP persistence + duplicate prevention | ✅ |
| Screen-level drop-off analytics | ✅ |
| Admin dashboard | ✅ |
| CSV bulk guest import | ✅ |
| AI story generation (Anthropic) | ✅ |
| AI personalised log messages | ✅ |
| Arabic RTL support | ✅ |
| Image upload (Cloudinary) | ✅ |
| JWT auth for event owners | ✅ |
| Rate limiting | ✅ |
| Docker Compose | ✅ |
| Vercel + Railway deployment | ✅ |

---

## Quick Start

```bash
# Full setup in one go
docker-compose up --build

# See SETUP_GUIDE.md for step-by-step local dev setup
```

**Default invite URL after seed:**  
`http://localhost:3000/invite/demo-sarah-johnson`

**Admin panel:**  
`http://localhost:3000/admin` → `owner@example.com` / `demo1234`

---

## SaaS Path

See `docs/SAAS_ROADMAP.md` for the complete roadmap to:
- Subscription tiers (Free / Pro / Business)
- Viral sharing engine
- Template marketplace
- B2B / agency plans

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, Framer Motion, Zustand, Tailwind |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL via Prisma ORM |
| Cache | Redis |
| Storage | Cloudinary |
| AI | Anthropic Claude API |
| Auth | JWT |
| Deploy | Vercel (frontend) + Railway (backend) + Neon (DB) |
