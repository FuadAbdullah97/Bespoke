# Supabase setup

Bespoke uses Supabase for authentication, the Postgres database, and logo file storage. This guide walks through provisioning a Supabase project for local development or a new deployment.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com/) and create a new project (any region is fine for development).
2. Once the project has finished provisioning, open **Project Settings → API**.
3. Copy the **Project URL** and the **`anon` `public`** API key — you'll need these for `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Copy the **`service_role`** key as well (under the same page) for `SUPABASE_SERVICE_ROLE_KEY`. Treat this key as a secret — it bypasses Row Level Security and must never be exposed to the browser.

## 2. Configure environment variables

Create `.env.local` at the project root (copy from `.env.example`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_APP_URL=http://localhost:3000

SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

## 3. Apply the database schema

`supabase/schema.sql` is the single source of truth for the database schema. It is idempotent (safe to re-run) and creates:

- **Tables:** `brand_profiles`, `saved_designs`, `favorite_templates`, `download_history`
- **Indexes** on the foreign-key columns used for lookups
- **`updated_at` triggers** for `brand_profiles` and `saved_designs`
- **Row Level Security policies** on every table, scoped to `auth.uid()`
- **The `logos` Storage bucket** (public read, 5 MB limit, image MIME types only) with policies restricting writes/updates/deletes to a user's own folder (`logos/<user_id>/...`)
- **A trigger** that automatically creates an empty `brand_profiles` row whenever a new `auth.users` row is created

To apply it:

**Option A — Supabase Dashboard (simplest):**

1. Open your project in the Supabase Dashboard.
2. Go to the **SQL Editor**.
3. Paste the full contents of [`supabase/schema.sql`](../supabase/schema.sql) and run it.

**Option B — Supabase CLI:**

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db execute --file supabase/schema.sql
```

Re-run the same script any time it changes — every statement guards against re-creation (`create table if not exists`, `drop policy if exists`, etc.).

## 4. Verify the `logos` storage bucket

The schema script creates the `logos` bucket automatically. To double check:

1. Go to **Storage** in the Supabase Dashboard.
2. Confirm a `logos` bucket exists, is marked **Public**, and has a 5 MB file size limit.
3. Under the bucket's **Policies**, confirm the four policies from the script exist (`logos_public_read`, `logos_authenticated_insert_own_folder`, `logos_authenticated_update_own_folder`, `logos_authenticated_delete_own_folder`).

## 5. Configure Auth URLs

So that email confirmation and password-reset links redirect correctly:

1. Go to **Authentication → URL Configuration**.
2. Set **Site URL** to your app's URL (`http://localhost:3000` for local dev, or your production domain).
3. Add the following to **Redirect URLs**:
   - `http://localhost:3000/auth/callback` (local development)
   - `https://<your-production-domain>/auth/callback` (production)

Bespoke's email/password auth flows (`app/(auth)/**`) route through `app/auth/callback/route.ts`, which exchanges the Supabase PKCE code (or email `token_hash`) for a session cookie before redirecting into the app. The post-login destination is remembered in a short-lived cookie so the Redirect URL can stay an exact `/auth/callback` match.

**Important:** Open the confirmation email in the **same browser** you used to sign up. PKCE stores a one-time verifier in that browser; opening the link on another device will fail and land on `/login?error=auth_callback_failed`.

## 6. Run the app

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, sign up for an account, and confirm that:

- Signing up creates a `brand_profiles` row automatically (check the **Table Editor** in Supabase).
- Uploading a logo in Brand Studio stores a file under `logos/<your-user-id>/...` in Storage.
- Saving a design in the generator creates a row in `saved_designs`.

## Notes on graceful degradation

If `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not set, Bespoke does **not** crash — `lib/supabase/env.ts` returns `null` and Supabase-backed features (auth, brand profiles, saved designs) are disabled while the anonymous QR generator keeps working. This is intentional: it keeps `npm run build` and the anonymous flow usable in environments without secrets (e.g. CI), but it means the app is only "feature complete" once real Supabase credentials are configured.
