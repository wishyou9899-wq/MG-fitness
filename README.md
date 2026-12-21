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
   │     ├── /admin/login — Role-protected sign-in
   │     ├── /admin/members — Register entries + unique QR pass generator
   │     ├── /admin/check-in — Camera & scanner QR entry verification
   │     └── /admin/plans, services, trainers, gallery, testimonials, content, settings
   │
   └── Server Layer & APIs
         ├── Turso Cloud (libSQL) via Drizzle ORM
         ├── Signed Media Uploads via Cloudinary (optional)
         └── Transactional Email via Resend (optional)
```

> **Note:** Online payment processing (Razorpay) is intentionally deferred per owner request. Memberships can be reserved online and settled directly at the gym reception.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict`)
- **Styling & UI:** Tailwind CSS v4 (Green & Black animated theme), Radix Primitives
- **Database:** Turso Cloud (libSQL) + Drizzle ORM
- **Validation & QR:** Zod v4, `qrcode`, `jsqr`
- **Testing:** Vitest (unit + integration)
- **Package Manager:** `pnpm`
- **CI:** `.github/workflows/ci.yml`

---

## Deploy to Vercel (Recommended)

1. Go to https://vercel.com/new and import `wishyou9899-wq/MG-fitness`.
2. In **Environment Variables**, add:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL` *(your Vercel URL or custom domain)*
   - `CRON_SECRET`
3. Click **Deploy** (Vercel automatically detects Next.js + `pnpm` and builds with `pnpm build`).
4. Ensure your Turso Cloud database has tables and seed data applied (run `pnpm db:migrate` and `pnpm db:seed` once with your Turso env vars).

> **Commercial Use Note:** Vercel Hobby forbids commercial business websites. Use **Vercel Pro** (supports Mumbai `bom1`, env vars, cron) or **Railway** for live commercial operation.

---

## Local Quick Start

```bash
pnpm install
cp .env.example .env.local
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Run quality checks:

```bash
pnpm typecheck
pnpm lint
pnpm test:unit
pnpm build
```
