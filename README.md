# MG Fitness GYM — Website & Gym Management Platform

Production-grade web application and admin platform for **MG Fitness GYM** (Law Gate, Phagwara, Punjab, India — near Lovely Professional University).

## Architecture Overview

```
Browser (Mobile / Desktop)
   │
   ├── Public Routes (/(public)/*)
   │     ├── Home, About, Services, Plans, Trainers, Gallery, Contact
   │     ├── Free Trial Booking (/free-trial) & Join Registration (/join)
   │     └── DPDPA 2023 & Gym Policies (/legal/*)
   │
   ├── Protected Admin Routes (/admin/*)
   │     └── Content, Members, Memberships, Enquiries, Trials, Settings, Audit Log
   │
   └── Server Layer & APIs
         ├── Turso Cloud (libSQL) via Drizzle ORM (Stage 3)
         ├── Signed Media Uploads via Cloudinary (Stage 7)
         └── Transactional Email via Resend (Stage 8)
```

> **Note:** Online payment processing (Razorpay) is intentionally deferred per owner request. Memberships can be reserved online and settled directly at the gym reception.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict`)
- **Styling & UI:** Tailwind CSS v4, Radix Primitives + custom shadcn-style components
- **Validation:** Zod v4 (`src/lib/env.ts`)
- **Testing:** Vitest (unit), Playwright (E2E in Stage 11)
- **Package Manager:** `pnpm`
- **CI:** `.github/workflows/ci.yml` (Gitleaks secret scan, typecheck, lint, unit tests, production build)

## Hosting Recommendation (Commercial Use)

Because commercial business websites are prohibited on free hobby tiers (e.g., Vercel Hobby), recommended commercial-friendly options are:

1. **Vercel Pro** (~USD \$20/month) — Supports Mumbai (`bom1`) serverless region, environment variables, webhooks, and scheduled cron jobs.
2. **Railway** (usage-based, ~USD \$5–\$15/month, closest region Singapore) — Supports long-running Node.js Next.js server, env vars, and cron schedules.

## Quick Start

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Run quality checks:

```bash
pnpm typecheck
pnpm lint
pnpm test:unit
pnpm build
```
