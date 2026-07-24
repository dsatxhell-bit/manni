# Manifest

A real Next.js/Supabase/Stripe/Resend dropshipping research app. Data, sessions, billing state, watchlists, tariff rates, and admin publishing are persistent and server-backed.

## What is implemented
- `/`: database counts, latest pick, newsletter insert + Resend email
- `/picks`: database query; newest two free, archive gated by profile subscription
- `/picks/[id]`: server-side Pro redirect and database-enforced RLS
- `/tools/margin-calculator`: tariff countries/rates loaded from Supabase
- `/tools/suppliers`: URL-backed filtering; free preview and Pro full list
- `/tools/tariffs`: database rows and real `updated_at`
- `/pricing`: real Stripe Checkout POST
- `/signup`, `/login`, `/forgot-password`, `/reset-password`: Supabase Auth
- `/account`: real subscription state, Stripe Portal, logout
- `/watchlist`: per-user persistent records
- `/admin`: role-protected database forms for picks, suppliers, tariffs
- Stripe webhook: Checkout completion and subscription deletion sync

There is no fake blog. It is intentionally omitted until real MDX content exists. There are no testimonials because real testimonials do not exist yet.

## Setup
1. Create a Supabase project.
2. In SQL Editor run `supabase/migrations/001_manifest.sql`.
3. In Authentication > URL configuration set Site URL to your Vercel URL and add `http://localhost:3000/auth/callback` plus your production `/auth/callback` URL.
4. Copy `.env.example` to `.env.local` and fill every value.
5. To make an account admin after signup, run: `update public.profiles set is_admin=true where email='you@example.com';`
6. In Stripe create a recurring monthly Product/Price and place its Price ID in `STRIPE_PRO_PRICE_ID`.
7. Add a Stripe webhook endpoint: `https://YOUR_DOMAIN/api/stripe/webhook`. Subscribe to `checkout.session.completed` and `customer.subscription.deleted`. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
8. In Resend verify your sending domain and set `RESEND_FROM_EMAIL`.
9. Run `npm install && npm run dev`.
10. Deploy the GitHub repository to Vercel and add all environment variables there.

## Security
- Service-role keys are used only in server routes.
- Stripe webhook signatures are verified.
- Auth sessions use Supabase SSR cookies.
- Pro pick access is enforced both in Next server rendering and Supabase RLS.
- Admin forms require a server-verified `is_admin` profile.

## One setup-dependent limitation
Emails only send after a valid Resend API key and verified sender domain are configured. Without them, database operations still work but email delivery is skipped.
