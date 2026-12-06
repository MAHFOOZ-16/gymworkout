# FitOS ASAP Fix Plan

## Visual Direction

FitOS should feel like a premium gym demo app, not a generic tracker:

- Dark, calm, media-first surfaces with large exercise footage.
- Minimal cards, clear setup data, and direct coaching cues.
- Components should help users understand how to physically perform the exercise.
- The treadmill page should lead with a real walking demo when available, plus speed, incline, duration, and form cues.

## Database Direction

Keep the current local-first storage while the UI is still changing. It costs nothing, needs no credentials, and cannot block development.

When cloud sync is needed, use this order:

1. Neon Postgres
   - Best replacement for Supabase database if auth/storage are not required yet.
   - Keeps SQL/Postgres, so the current app can grow into a real backend without a redesign.
   - Use `DATABASE_URL` and server actions/API routes.

2. Turso
   - Good if the app needs edge SQLite and lots of small databases.
   - Less direct if you want to preserve the original Supabase/Postgres schema.

3. Vercel Postgres / Vercel storage
   - Convenient if everything is deployed on Vercel.
   - Check current quotas before committing.

Do not add another hosted database until the UI direction is accepted. Otherwise schema work gets wasted.

## Animation Direction

Use real MP4/GIF exercise demos first. The current `Male.OBJ` has no skeleton, so it cannot produce a real walk/run cycle by itself and should not be used as a fake body-string fallback.

Fastest realistic path:

1. Record the exercise on a phone.
2. Trim and compress the demo as MP4.
3. Put it in `public/exercise-media/{exercise_id}.mp4`.
4. Optional: add `{exercise_id}.webp` as the poster.
5. Reload the app.

Optional 3D treadmill path:

1. Use AccuRIG or Mixamo to rig the human model.
2. Apply a treadmill walk / incline walk / cardio run motion.
3. Export FBX.
4. Open in Blender and export `.glb` with animation.
5. Put it in `public/models/athlete-walk.glb`.
6. Set:

```bash
NEXT_PUBLIC_TREADMILL_MODEL_URL=/models/athlete-walk.glb
```

No component rewrite is needed. The existing Three.js loader plays the first embedded GLB animation clip.

## Free / Low-Cost Motion Tools To Try

- Mixamo: quickest for walk/run clips on a humanoid model.
- AccuRIG: useful if Mixamo does not rig the supplied OBJ cleanly.
- Rokoko Vision: video-to-motion option when you want a custom movement.
- Blender: final cleanup and GLB export.
- Spline: good for surreal 3D web scenes, not the main choice for skeletal treadmill motion.
- Rive: good for 2D micro-interactions, not for realistic 3D human movement.

See [animation/free-animation-toolkit.md](animation/free-animation-toolkit.md) for the detailed tool pipeline.

## UI Inspiration Sources

- 21st.dev can be used for React/Tailwind reference components and motion ideas, but FitOS should not paste a full component unchanged.
- Use it to study one interaction pattern at a time: command menus, scanner cards, animated meters, orbital controls, or kinetic hero surfaces.
- Adapt the pattern into FitOS variables, workout copy, and cardio-specific controls so the result still feels like a custom fitness cockpit.
