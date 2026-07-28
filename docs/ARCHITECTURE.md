# Architecture

This document summarizes Bespoke's technical architecture. It intentionally stays high-level; product behavior and requirements live in [`PRD.md`](../PRD.md).

## Overview

Bespoke is a Next.js 15 App Router application. There is no separate backend service: server-side logic lives in Next.js Server Components, Server Actions, and Route Handlers, and persistence/auth/file storage is provided by Supabase (Postgres + Auth + Storage).

```
┌──────────────────────────────────────────────────────────────────┐
│ Browser                                                           │
│  React 19 client components (features/*, components/*)           │
│    - Generator (QR + template configuration)                     │
│    - Brand Studio (logo, colors, typography)                     │
│    - Zustand stores (auth-store, generator-store) for client UI  │
│      state; TanStack Query for server-state caching               │
│    - Client-side brand color extraction (Canvas API, no AI API)  │
│    - Client-side export: html-to-image → jsPDF                   │
└───────────────┬───────────────────────────────┬──────────────────┘
                │ Server Components / Actions     │ supabase-js (RLS)
                ▼                                 ▼
┌──────────────────────────────┐      ┌───────────────────────────┐
│ Next.js server runtime        │      │ Supabase                  │
│  - app/**/page.tsx (RSC)      │      │  - Auth (email/password)  │
│  - actions/** (Server Actions)│      │  - Postgres (RLS-scoped)  │
│  - middleware.ts (session     │      │  - Storage bucket `logos` │
│    refresh + route guards)    │      │                           │
└──────────────────────────────┘      └───────────────────────────┘
```

## Request/data flow

- **Anonymous flow (always available):** a visitor pastes a Google Review URL into the generator, picks a template, and exports a design. No Supabase session is required. Review URLs are validated client-side via `lib/validations/review-url.ts` / `utils/url.ts`, which is the single source of truth for what counts as a valid Google review link.
- **Authenticated flow:** `middleware.ts` refreshes the Supabase session on every request and redirects unauthenticated users away from protected routes (`/brand-studio`, `/designs`, `/settings`, `/dashboard`). Once signed in, a user's `brand_profiles` row (auto-created via a Postgres trigger on signup) drives their default brand colors, logo, and typography across the app.
- **Brand color extraction ("AI Brand Matching"):** despite the name, this does **not** call an external AI API. `services/brand-analysis.ts` decodes a user's uploaded logo with the Canvas API, buckets/clusters pixel colors (ignoring near-white/near-black backgrounds), and derives a balanced 7-color palette plus a typography recommendation using deterministic color-math heuristics (`utils/color.ts`). Every suggestion is presented to the user for review — the app never silently applies extracted colors.
- **Templates:** `constants/templates.ts` is the single source of truth for the template catalog (layout, sizing, print recommendations, free vs. premium). `components/templates/TemplateRenderer.tsx` renders a template + brand + content into a live preview; the same renderer backs both on-screen previews and the export pipeline.
- **Export:** designs are rasterized client-side (`html-to-image`) and assembled into a print-ready PDF (`jspdf`) at the template's declared physical size — no server-side rendering is involved.
- **Persistence:** signed-in users can save a design configuration (`saved_designs`), favorite templates (`favorite_templates`), and see a lightweight download audit log (`download_history`). All persistence happens directly from the client via the Supabase JS client, protected by Postgres Row Level Security — there is intentionally no bespoke CRUD API layer for these tables.

## Directory responsibilities

| Directory | Responsibility |
| --- | --- |
| `app/` | Routing, layouts, metadata, and route handlers (App Router conventions) |
| `features/` | Feature-scoped UI composed from `components/`, feature-local hooks, and state (one subfolder per product area: generator, brand-studio, dashboard, designs, settings, templates, resources, auth) |
| `components/ui/` | Low-level design-system primitives (Radix UI + Tailwind, shadcn-style) |
| `components/templates/` | Template rendering shared by preview and export |
| `components/layout/`, `components/marketing/` | Shells, navigation, and public marketing sections |
| `actions/` | Server Actions |
| `lib/supabase/` | Supabase client factories for browser, server (RSC/Server Actions), middleware, and admin contexts, plus graceful environment-variable access (`env.ts`) |
| `lib/validations/` | Zod schemas shared by forms and server-side validation |
| `services/` | Framework-agnostic business logic (brand analysis, design/account/storage/download services) — pure functions wherever possible, so they're unit-testable without a browser or network |
| `stores/` | Zustand client stores for cross-component UI state (e.g. auth session mirror) |
| `constants/` | Static content and configuration: template catalog, design defaults, navigation, marketing copy |
| `types/` | Shared TypeScript types, including a hand-maintained mirror of the Supabase schema (`types/database.ts`) |
| `supabase/` | `schema.sql` — the source of truth for tables, RLS policies, and storage bucket policies |

## Key design decisions

- **Graceful Supabase degradation.** `lib/supabase/env.ts` returns `null` instead of throwing when Supabase credentials are absent, so `next build` and the anonymous generator flow work in environments without secrets configured (e.g. CI). Authenticated features simply disable themselves rather than falling back to a mock/bypassed auth mode.
- **No server-side AI dependency.** Brand color extraction runs entirely client-side. This keeps the product fast, avoids API costs/quota concerns, and keeps user logos off any third-party AI service.
- **Client-owned document generation.** PDF/image export happens in the browser, so it scales with client devices rather than server compute, and requires no headless-browser rendering infrastructure.
- **RLS as the authorization boundary.** There is no custom API layer in front of `brand_profiles`, `saved_designs`, `favorite_templates`, or `download_history` — Postgres Row Level Security (see `supabase/schema.sql`) is the sole authorization mechanism for those tables.
- **Pure, testable core logic.** Color math (`utils/color.ts`), URL validation (`utils/url.ts`), and the template catalog (`constants/templates.ts`) are framework-agnostic modules with no React/Next.js/Supabase dependencies, which is what makes them straightforward to unit test with Vitest (see `npm run test:run`).
