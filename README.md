# FitOS

Surreal cardio tracker built with Next.js 15, Tailwind CSS v4, TanStack Query, Zustand, Framer Motion, Recharts, Lucide React, and Three.js.

The current build uses Neon Postgres for authenticated workout/profile storage. Supabase is not required.

Use Settings > Local Data for local JSON backup/import safety while the cloud data layer is active.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Development uses `.next-dev` so local preview does not conflict with production builds in `.next`. If another local server is already running, use an isolated cache instead of deleting folders:

```bash
NEXT_DIST_DIR=.next-dev-qa npm run dev -- -p 3005
```

Run an isolated production verification without touching the live development cache:

```bash
npm run build:verify
```

## Exercise Demo Media

FitOS looks for real recorded demos in `public/exercise-media`.

Use the exercise id as the filename:

```bash
public/exercise-media/treadmill_incline_steady.mp4
public/exercise-media/home_jump_squats_lower.mp4
public/exercise-media/plank_steady.mp4
```

Optional poster images can use the same id with `.webp`. If a file is missing, the app shows a clean demo-pending coaching panel instead of fake generated movement.

## Optional Treadmill 3D Context

The supplied static OBJ source is preserved at `public/models/male.obj` for future rigging only. The current web scene does not load OBJ files or fake a walking cycle from them.

Open `/motion-lab` in the app for the free rigging and GLB workflow.

If you later need a lightweight OBJ reference file for an external rigging pass, regenerate it without installing additional tooling:

```bash
npm run optimize:model
```

The original source is excluded from Vercel upload through `.vercelignore`.

The OBJ is no longer used as a fake walking animation fallback. For a realistic 3D athlete, export a rigged GLB/GLTF with an embedded walking animation and set:

```bash
NEXT_PUBLIC_TREADMILL_MODEL_URL=/models/athlete-walk.glb
```

The treadmill scene detects GLB/GLTF assets and plays the first embedded clip automatically. When the variable is not configured, it only shows a clean treadmill context with speed and incline.

### Upgrade To A Skeletal Walk

1. Rig the supplied sculpt with [AccuRIG](https://www.reallusion.com/auto-rig/accurig/) or upload it to [Mixamo](https://helpx.adobe.com/creative-cloud/help/mixamo-rigging-animation.html).
2. Apply a natural treadmill-style walking animation and export the rigged character as FBX.
3. Import the FBX into [Blender](https://www.blender.org/) and export it as a single GLB file with animation enabled.
4. Place the file at `public/models/athlete-walk.glb`.
5. Add this to `.env.local`:

```bash
NEXT_PUBLIC_TREADMILL_MODEL_URL=/models/athlete-walk.glb
```

Restart `npm run dev`. No component rewrite is required.

## Environment Variables

For hosted login and workout storage, set:

```bash
DATABASE_URL="postgresql://..."
AUTH_SESSION_SECRET="generate-a-long-random-secret"
```

If you later enable progress photo uploads, add Cloudinary keys on the server side only.

See [docs/asap-fix-plan.md](docs/asap-fix-plan.md) for the database and animation upgrade path.
Use [docs/database/neon-schema.sql](docs/database/neon-schema.sql) when creating the hosted Postgres schema.
Use [docs/animation/free-animation-toolkit.md](docs/animation/free-animation-toolkit.md) when creating exercise videos or the optional rigged treadmill character.

## Deploy

```bash
vercel login
npx vercel --prod
```

Add `DATABASE_URL` and `AUTH_SESSION_SECRET` to Vercel before deploying the cloud-login build.
