# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DINKLife Waitlist is a **Next.js 15 fullstack marketing site** targeting DINK (Dual Income, No Kids) couples. It combines an animated landing page with a "Founders Club" monetization flow: users select a pricing tier and are redirected to Stripe checkout. A PostgreSQL database (via Prisma) stores waitlist entries and a stub user/auth model.

## Commands

```bash
npm run dev          # Start dev server with Turbopack on port 3001
npm run build        # Production build
npm run lint         # Run ESLint with auto-fix (Prettier integrated)
npm run db:generate  # Regenerate Prisma client after schema changes
npm run db:push      # Push schema changes to the database (no migrations)
npm run db:studio    # Open Prisma Studio GUI
```

There is no test suite configured.

## Environment Variables

Copy `.env.example` to `.env.local` before running locally. Required vars:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | NextAuth secret (generate: `npx auth secret`) |
| `STRIPE_SECRET_KEY` | Stripe API secret key |
| `STRIPE_PRICE_TIER_1/2/3` | Stripe Price IDs for the three Founders tiers |
| `NEXT_PUBLIC_BASE_URL` | Public base URL (used in SEO/metadata) |

## Architecture

### App Router Layout

The root layout (`app/layout.tsx`) wraps everything in:
1. **`Providers`** — HeroUI + next-themes
2. **`HeroCarouselProvider`** — carousel slide state
3. **`WaitlistModalProvider`** (in `providers.tsx`) — the modal lives here, globally, so any component can call `useWaitlistModal().openWaitlistModal()` to trigger the Founders Club CTA

`FloatingWaitlistButton` and `Footer` are rendered at the root layout level, outside the page content, so they appear on every page.

### Primary User Flow

```
Any CTA button → useWaitlistModal().openWaitlistModal()
  → WaitlistModalContext renders Modal (HeroUI)
  → User selects tier → POST /api/stripe/create-checkout-session
  → Redirect to Stripe-hosted checkout page
```

The waitlist signup endpoint (`POST /api/waitlist/signup`) is a secondary path that stores email + name in Postgres; the primary conversion path is Stripe.

### API Routes

- **`POST /api/waitlist/signup`** — Validates email, upserts into `WaitlistEntry` via raw SQL (`ON CONFLICT DO NOTHING`). Returns `{ success: true }` on both new and duplicate emails.
- **`POST /api/stripe/create-checkout-session`** — Accepts `{ tierId: "tier_1" | "tier_2" | "tier_3" }`, maps to env var Stripe Price IDs, creates and returns a Stripe checkout session URL.

### Database (Prisma + PostgreSQL)

Two models in `prisma/schema.prisma`:
- **`User`** — email/password auth (bcryptjs hashing), used by NextAuth credentials provider. Auth is wired up but the login page (`app/login/`) currently redirects home.
- **`WaitlistEntry`** — stores signups. Unique on email. `source` field tracks how they signed up (e.g. `"signup_api"`).

After any schema change: `npm run db:push && npm run db:generate`.

### Styling & Branding

All color values are centralized in **`constants/brand.ts`** — use `BRAND_COLORS`, `BRAND_COLORS_RGBA`, and `BRAND_GRADIENTS` rather than hardcoding hex values. The Tailwind config also exposes these as `brand-dark`, `brand-primary`, `brand-light` utility classes.

- Fonts: `Outfit` (sans, `--font-sans`) and `Rubik` (mono, `--font-mono`) via `config/fonts.ts`
- Tailwind v4 with HeroUI theme plugin (`heroui()`)
- Framer Motion for animations; `components/ui/ScrollAnimation.tsx` is the shared wrapper for IntersectionObserver-based fade/slide-in effects

### State Management

Context-only (no external state library):
- **`WaitlistModalContext`** — modal open/close + Stripe checkout loading state
- **`HeroCarouselContext`** — active slide index for the hero carousel

### SEO

`app/robots.ts` and `app/sitemap.ts` auto-generate those files. All metadata (title templates, OG, Twitter card, keywords) is defined centrally in `config/site.ts` and imported into `app/layout.tsx`.

## Key Conventions

- **`"use client"` boundary** — components using hooks, context, or browser APIs must be client components. Server components are the default; only add `"use client"` when needed.
- **HeroUI components** — prefer HeroUI primitives (`@heroui/*`) for UI elements before writing custom ones. Import from the specific package (e.g., `@heroui/button`), not from a barrel.
- **No Prisma ORM for upserts** — the waitlist insert uses `prisma.$executeRaw` with `ON CONFLICT DO NOTHING` by design, not the Prisma upsert API.
- **`#region agent log` blocks** — fire-and-forget `fetch` calls to `http://127.0.0.1:7242` exist throughout API routes and context files for debug telemetry. Do not remove or rely on them; they always `.catch(() => {})`.
- **Founders tier config** — tier IDs and labels live in `constants/founders-tiers.ts`. Pricing is TBD; Stripe Price IDs are injected via env vars, not hardcoded.
