# Move Local FitOS Data To Neon

Use this when you want to migrate old browser-local FitOS backup data into the new Neon-backed account model.

1. Create a Neon project.
2. Copy the pooled connection string into `.env.local`:

```bash
DATABASE_URL="postgresql://..."
AUTH_SESSION_SECRET="generate-a-long-random-secret"
```

3. Run [neon-schema.sql](./neon-schema.sql) in the Neon SQL editor.
4. In FitOS, open Settings > Local Data > Export JSON.
5. Import the exported JSON through a small server import script or admin route.

The app now uses Neon for authenticated profile/workout storage. Browser-local data remains useful only as an export/import backup source.

## Why Neon Instead Of Supabase

- No Supabase project quota pressure.
- Same Postgres data model.
- Works well with Vercel/serverless.
- No Supabase Auth/RLS lock-in while the app is still personal and single-user.

## What The App Uses Now

- A server-only database client using `DATABASE_URL`.
- Next.js API routes for auth, profile, workout logs, and body metrics.
- Keep the local JSON export/import as backup and migration safety.
- Custom email/password auth with HTTP-only session cookies.
