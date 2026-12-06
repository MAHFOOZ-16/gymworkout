# Free Demo Media Toolkit For FitOS

FitOS now uses real user-provided MP4/GIF exercise demos first. The static `Male.OBJ` is preserved for a future rigged GLB workflow, but it is no longer used as a fake walking animation fallback because OBJ files do not include bones or animation clips.

## Fastest Path

1. Record the exercise on a phone in vertical or square framing.
2. Trim the clip to a clean loop in CapCut, iMovie, or any editor.
3. Compress to MP4 with HandBrake if needed.
4. Place it here:

```bash
public/exercise-media/{exercise_id}.mp4
```

5. Optionally add a poster:

```bash
public/exercise-media/{exercise_id}.webp
```

6. Reload the app. The exercise detail page will play the demo automatically.

## Optional 3D Path

Use this only when you want a real rigged treadmill athlete:

1. Rig the model in Mixamo or AccuRIG.
2. Apply a walking, jogging, or incline-walk motion.
3. Export FBX.
4. Open the file in Blender.
5. Export a single animated `.glb`.
6. Place it here:

```bash
public/models/athlete-walk.glb
```

7. Add this to `.env.local`:

```bash
NEXT_PUBLIC_TREADMILL_MODEL_URL=/models/athlete-walk.glb
```

FitOS detects GLB/GLTF and plays the first embedded animation clip automatically. Without this file, FitOS shows a clean treadmill context only.

## Best Tools

### Mixamo

Use this first if the model rigs cleanly as a humanoid.

- Official FAQ says Mixamo is free with an Adobe ID.
- Best for quick biped rigging and ready-made walking/running animations.
- Limitation: only for biped humanoid characters.

Link: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html

### AccuRIG

Use this if Mixamo does not understand the OBJ well.

- Good auto-rigging route for a custom body mesh.
- Export the rigged result, then bring it into Blender.

Link: https://www.reallusion.com/auto-rig/accurig/

### Rokoko Vision

Use this if you want custom motion from a real treadmill or walking video.

- Browser-based AI mocap.
- Official page describes free capture and export to `.FBX` or `.BVH`.
- Best for recording your own incline-walk movement and retargeting it.

Link: https://www.rokoko.com/products/vision

### Blender

Use this as the final cleanup/export tool.

- Import FBX/BVH.
- Clean timing and foot placement.
- Export `.glb` with animation for Three.js.

Link: https://docs.blender.org/manual/en/4.2/addons/import_export/scene_gltf2.html

## Best Open Source Repos

### glTF-Blender-IO

Blender's glTF importer/exporter project. Use it when debugging GLB export problems.

Link: https://github.com/KhronosGroup/glTF-Blender-IO

### Three.js

FitOS already uses Three.js. Use examples like `GLTFLoader`, `AnimationMixer`, and character animation demos as reference.

Link: https://github.com/mrdoob/three.js

## What Not To Waste Time On

- Do not keep trying to make the OBJ itself run perfectly. It has no skeleton.
- Do not add shader deformation or body strings as the main solution. They will never be clean biomechanical motion.
- Do not buy a database or animation subscription before the rigged GLB path is tested once.
