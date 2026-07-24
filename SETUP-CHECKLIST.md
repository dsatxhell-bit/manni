# Manifest launch checklist

## Already completed in this project
- Real Supabase SSR authentication flows
- Password recovery callback and session exchange
- Database-backed picks, tariffs, suppliers, watchlists, and admin forms
- Server-enforced access to the two newest free picks
- Redacted archive previews without exposing paid margin data
- Supplier database protection with a limited preview RPC
- Stripe Checkout, Customer Portal, and signed webhook routes
- Confirmed newsletter opt-in using a unique email token
- Resend transactional email integration
- Admin and user Row Level Security policies
- Logout redirect and safe environment-file exclusions

## Actions that require the account owner
1. Create the Supabase project and run `supabase/migrations/001_manifest.sql`.
2. Create the Stripe product/recurring price and webhook secret.
3. Verify a sender domain in Resend.
4. Add the values from `.env.example` to Vercel.
5. Deploy and run the tests listed in `README.md`.
6. Promote the intended account to admin with the SQL command in `README.md`.

Never paste secret keys into GitHub or a public chat.
