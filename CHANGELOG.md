# Changelog

## [Stage 1] - 2026-12-21

### Added
- Project scaffold with Next.js 16.5.3, React 19.3.1, TypeScript 6.0.3 (`strict` + `noUncheckedIndexedAccess`), Tailwind CSS 4.3.5, ESLint 9, and Vitest 5.1.2.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) with Gitleaks secret scanning, typecheck, lint, unit tests, and build verification.
- Environment variable template (`.env.example`) and Zod v4 validation (`src/lib/env.ts`) with unit tests (`tests/unit/env.test.ts`).
- Brand design system derived from MG Fitness GYM's physical signage (`public/brand/mg-fitness-signage.jpg`), documented in `docs/design-system.md`.
- Core UI primitives (`Button`, `Card`, `Badge`, `Input`, `Textarea`, `Label`, `Separator`) and `BrandLogo`.
- Public layout shell (`SiteHeader`, `SiteFooter`, skip-to-content link, home shell) and `/admin` protected shell (`noindex`), plus `/api/health`, `not-found.tsx`, `error.tsx`, and `loading.tsx`.
- INR paise formatting and WhatsApp URL normalization utilities (`src/lib/utils.ts`) with unit tests (`tests/unit/utils.test.ts`).

### Deferred
- Online Razorpay payment gateway deferred per owner instruction.
