# Bespoke

**Bespoke** helps beauty and wellness businesses — PMU artists, med spas, salons, and aesthetic clinics — create beautifully branded, print-ready Google Review QR cards in minutes, with no design experience required.

Paste a Google Review link, pick from a curated library of premium print templates, personalize it with your logo and brand colors (or let Bespoke suggest a palette straight from your logo), and export a print-ready design. Signed-in users get a persistent Brand Profile, saved designs, and a dashboard; the core generator also works anonymously.

See [`PRD.md`](./PRD.md) for the full product specification, [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for a technical overview, and [`docs/SETUP.md`](./docs/SETUP.md) for Supabase setup steps.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router, React 19) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| UI primitives | Radix UI + [shadcn](https://ui.shadcn.com/)-style components (`components/ui`) |
| State | Zustand (client stores), TanStack Query (server state) |
| Forms & validation | React Hook Form + Zod |
| Backend | Supabase (Postgres, Auth, Storage) |
| QR / export | `qrcode.react`, `html-to-image`, `jspdf` |
| Testing | Vitest + Testing Library (jsdom) |
| Linting / formatting | ESLint (`next lint`), Prettier |

## Getting started

### Prerequisites

- Node.js 22+
- npm
- A [Supabase](https://supabase.com/) project (free tier is enough for local development)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your Supabase project's credentials:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public API key (safe to expose to the browser; protected by RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Used for privileged server-side operations. **Never** expose this to the client. |
| `NEXT_PUBLIC_APP_URL` | Recommended | Base URL of the deployed app (e.g. auth redirect callbacks). Defaults to `http://localhost:3000` locally. |

Without Supabase credentials configured, the app still builds and the anonymous QR generator works — authentication and brand-profile features degrade gracefully instead of crashing (see `lib/supabase/env.ts`).

### 3. Apply the database schema

Run [`supabase/schema.sql`](./supabase/schema.sql) against your Supabase project (via the SQL editor in the Supabase dashboard, or the Supabase CLI). See [`docs/SETUP.md`](./docs/SETUP.md) for step-by-step instructions, including the `logos` storage bucket and its policies.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`next lint`) |
| `npm run typecheck` | Run the TypeScript compiler in `--noEmit` mode |
| `npm run test` | Run the Vitest suite in watch mode |
| `npm run test:run` | Run the Vitest suite once (CI mode) |
| `npm run format` | Format the codebase with Prettier |

## Project structure

```
app/                  Next.js App Router routes (pages, layouts, route handlers)
  (auth)/             Public auth flows: login, signup, password reset
  brand-studio/        Brand profile editor (logo, colors, typography)
  dashboard/           Signed-in home: recent designs, brand status, quick actions
  designs/             Saved design library
  generator/           The core, always-available QR card generator
  templates/           Template gallery
  resources/           Marketing/education articles
features/             Feature-scoped UI, composed from `components/` + hooks/state
components/
  ui/                  Design-system primitives (button, dialog, input, ...)
  templates/           Template rendering (`TemplateRenderer`, `TemplateGrid`, ...)
  layout/              Shells, headers, footer
  marketing/           Public marketing sections
actions/               Server actions
lib/
  supabase/            Supabase client factories (browser, server, middleware, admin) + env access
  validations/         Zod schemas (e.g. review URL validation)
  auth/                Auth helpers
services/              Framework-agnostic business logic (brand analysis, storage, downloads, ...)
stores/                Zustand client state (auth store, generator store)
hooks/                 Shared React hooks
constants/             Static content: template catalog, design defaults, navigation, copy
types/                 Shared TypeScript types, including generated-style Supabase row types
supabase/              `schema.sql` — source of truth for the Postgres schema, RLS, and storage policies
docs/                  Architecture and setup documentation
```

## Testing

Unit tests live alongside the modules they cover (e.g. `utils/color.test.ts`) and run with [Vitest](https://vitest.dev/) in a jsdom environment:

```bash
npm run test:run
```

Coverage focuses on pure, framework-agnostic logic: color math and contrast (`utils/color.ts`), Google Review URL validation (`utils/url.ts`, `lib/validations/review-url.ts`), brand color extraction (`services/brand-analysis.ts`), and the template catalog's data integrity (`constants/templates.ts`).

## Deploying to Vercel

Bespoke is a standard Next.js App Router project and deploys to [Vercel](https://vercel.com/) with no special configuration:

1. Import the repository into Vercel.
2. Set the environment variables from the table above in the Vercel project settings (Production and Preview environments): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_APP_URL` (set this to your production domain, e.g. `https://usebespoke.com`).
3. Make sure the Supabase schema (`supabase/schema.sql`) has been applied to the Supabase project you're pointing at, including the `logos` storage bucket.
4. Add your production domain to the Supabase project's **Auth → URL Configuration** (site URL + redirect URLs) so auth callbacks (`/auth/callback`) work correctly.
5. Deploy — Vercel will run `npm run build` automatically.

No Vercel-specific configuration (e.g. `vercel.json`) is required; the build, output, and routing all follow Next.js defaults.
