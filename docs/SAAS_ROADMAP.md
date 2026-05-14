# SaaS Evolution Roadmap
## From Wedding Invitation Tool → Viral SaaS Platform

---

## Phase 1 — MVP (Months 1–2) ✅ BUILT
- Single event, single couple
- Invite token system
- RSVP with persistence
- Basic analytics dashboard
- Admin panel

---

## Phase 2 — Multi-Tenant SaaS (Months 3–4)

### Subscription Model
```
FREE tier:
  - 1 event
  - Up to 25 guests
  - Basic themes
  - Platform branding

PRO ($29/month):
  - Unlimited events
  - Unlimited guests
  - All themes
  - Custom domain
  - No platform branding
  - CSV import
  - Email sending

BUSINESS ($99/month):
  - Everything in PRO
  - AI story generation
  - AI personalised messages
  - Priority support
  - White-label option
  - Analytics export
```

### Implementation
```typescript
// Add to schema.prisma
model Subscription {
  id         String @id @default(cuid())
  ownerEmail String @unique
  plan       Plan   @default(FREE)
  stripeId   String?
  validUntil DateTime?
}

enum Plan { FREE PRO BUSINESS }
```

Add Stripe integration:
- `POST /api/billing/checkout` → create Stripe session
- `POST /api/billing/webhook` → handle Stripe events
- Middleware to check plan limits before allowing actions

---

## Phase 3 — Viral Sharing Engine (Month 5)

### Smart Sharing Features

1. **Guest referral system**: Each guest gets a "share with friends" button
   - Generates a unique tracking link
   - If their shared friends RSVP, original guest gets a "VIP" badge

2. **Social proof widget**: "47 people have already opened this invitation"

3. **Story sharing**: Guests can share a teaser card (not the full invite)
   ```
   GET /share/:token/card → returns a shareable OG image
   ```

4. **WhatsApp deep link generator**:
   ```
   https://wa.me/?text=I+just+received+the+most+beautiful+wedding+invitation...+[link]
   ```

5. **Viral loop**:
   - Guest opens invite → emotional experience
   - Sees "Create yours for free" CTA at the end
   - Lands on landing page → conversion

---

## Phase 4 — Template Marketplace (Months 6–8)

### Architecture

```
marketplace/
├── templates/
│   ├── elegant-arabic/      # RTL, ornate, gold
│   ├── modern-minimal/      # Clean, geometric
│   ├── beach-summer/        # Playful, colorful
│   ├── vintage-botanical/   # Floral, serif-heavy
│   └── [community-created]
├── components/
│   ├── ThemeProvider.tsx
│   └── TemplateRenderer.tsx
```

### Template Schema
```typescript
interface Template {
  id: string;
  name: string;
  author: string;           // platform or community member
  price: number;            // 0 for free, $X for premium
  previewUrl: string;
  themeTokens: ThemeTokens;
  screenConfig: FlowConfig;
  rating: number;
  downloads: number;
}
```

### Revenue Streams
- Free templates: platform gets viral exposure
- Premium templates: 70/30 split (creator/platform)
- Featured placement: $50/month per template
- Custom template commissions: $500–$2000

---

## Phase 5 — Platform Expansion (Months 9–12)

### New Event Types
- Engagement parties
- Baby showers  
- Graduations
- Corporate events
- Birthday "Big 3-0" invitations

Each gets its own:
- Theme variants
- Question bank
- AI story prompts
- Template sets

### B2B Play
- **Wedding planners**: Manage 50+ events per year
  → Agency plan at $299/month
- **Hotel/venue partnerships**: Hotels embed platform for their clients
  → White-label at $999/month + revenue share

---

## Technical Scaling Milestones

### 100 events/month
- Current architecture handles this fine
- Add Redis caching for invite payloads

### 1,000 events/month  
- Add CDN (Cloudflare) for invite pages
- Separate read replicas for analytics queries
- Queue system (BullMQ) for email/SMS sending

### 10,000+ events/month
- Multi-region deployment
- Invite pages as static sites generated at publish time
- Separate analytics microservice
- Real-time dashboard via WebSockets

---

## Key Metrics to Track

| Metric | Target |
|--------|--------|
| Invite open rate | >70% |
| Flow completion rate | >50% |
| RSVP submission rate | >80% of openers |
| Viral coefficient (K) | >0.3 |
| Free→Pro conversion | >5% |
| Monthly churn | <3% |
| NPS | >60 |
