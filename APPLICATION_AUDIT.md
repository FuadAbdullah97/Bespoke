# Bespoke Platform Architecture & Production Audit Reference

| Field | Value |
| :--- | :--- |
| **Platform Name** | Bespoke QR Generator & Brand Suite |
| **Architecture** | Next.js 15 App Router + React 19 + TypeScript |
| **Styling Engine** | Tailwind CSS v4 + Radix UI Primitives + Framer Motion |
| **State Management** | Zustand (Client Persistence) + TanStack React Query |
| **Database & Auth** | Supabase SSR + PostgreSQL (RLS Enforced) |
| **Export Engine** | HTML-to-Image (Canvas Raster) + jsPDF Client-Side Assembly |

---

## 1. Executive Summary & Production Posture
Bespoke is a high-performance, intentionally structured web application engineered for beauty professionals (MedSpas, PMU artists, luxury salons) to personalize, render, and export 4×6 print-ready Google Review QR marketing materials.

Unlike generic design utilities, Bespoke isolates client side processing to eliminate backend rendering compute overhead. Utilizing high-DPI offscreen DOM capturing and genuine JPG/PNG/PDF/SVG generation pipelines, every design executes with sub-millisecond local previews and zero cross-origin canvas tainting.

---

## 2. Core Subsystems & Remediation Verification

### 2.1 Editorial Marketing Shell & Public Landing Engine
- **Luxury Aesthetic**: Implements Inter (body) and Cormorant Garamond (display serif) variables with dedicated editorial palettes (#12100E Charcoal, #F4EFE6 Warm Parchment, and #C4A574 Champagne Gold accents).
- **Symmetrical Showcase**: The landing collection features a balanced 2×2 showcase grid (`FeaturedTemplates`), ensuring clean vertical rhythm across desktop and mobile breakpoints.
- **SEO & Social Graph**: All routes emit deduplicated Document Title metadata, preventing redundant brand concatenation while preserving clean social linking previews.

### 2.2 Interactive Review Generator & Offscreen Raster Engine
- **Client-Side Export**: Rasterizes DOM nodes via `html-to-image` using customized pixel ratios (standard 300dpi feel for PNGs/JPGs; ultra-high resolution for PDF printing).
- **CORS Immunity & Blob Sanitization**: Logo uploads enforce HTTP/HTTPS protocol verification and attach `crossOrigin="anonymous"` headers. Ephemeral blob URLs are sanitized during Zustand rehydration to maintain consistent rendering across session reloads.

### 2.3 Resilient App Router & Auth Security
- **Instant Skeleton Hydration**: All authenticated workspace routes (`/dashboard`, `/brand-studio`, `/designs`, `/settings`) utilize localized `loading.tsx` visual skeletons, preventing UI lockups during Server Component data fetching.
- **Strict OAuth Redirect Sanitation**: The PKCE token exchange handler (`app/auth/callback/route.ts`) inspects redirection parameters against protocol-relative external injection (`//` or `/\`).

---

## 3. Deployment & Environment Checklist
To publish to Vercel or custom Node host architectures, verify the following environment bindings:
- `NEXT_PUBLIC_SUPABASE_URL`: Public Supabase REST instance endpoint.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public client authentication credential.
- `SUPABASE_SERVICE_ROLE_KEY`: Private administrative bypass key for server maintenance operations.
