import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Box, BrainCircuit, Film, Footprints, GitBranch, Waypoints } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";

const pipeline = [
  { label: "01", title: "Record demo", body: "Film the exercise clearly on a phone. Use a stable angle that shows the full body and equipment." },
  { label: "02", title: "Trim loop", body: "Cut the clip to one clean movement cycle or a short repeatable demo." },
  { label: "03", title: "Name by id", body: "Save the file as exercise_id.mp4, for example treadmill_incline_steady.mp4." },
  { label: "04", title: "Drop into FitOS", body: "Place it in public/exercise-media. The app will play it automatically." },
];

const tools = [
  {
    icon: BrainCircuit,
    name: "Mixamo",
    type: "Free with Adobe ID",
    body: "Fastest test path for humanoid rigging plus ready-made walk/run clips.",
    href: "https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html",
    col: "var(--green)",
  },
  {
    icon: Box,
    name: "AccuRIG",
    type: "Free auto-rig app",
    body: "Better fallback when the supplied OBJ needs guided joint placement before motion.",
    href: "https://www.reallusion.com/auto-rig/accurig/",
    col: "var(--cyan)",
  },
  {
    icon: Film,
    name: "Rokoko Vision",
    type: "Free AI mocap",
    body: "Record or upload a short walk video, export motion, and retarget it in Blender.",
    href: "https://www.rokoko.com/products/vision",
    col: "var(--pink)",
  },
  {
    icon: GitBranch,
    name: "Blender glTF",
    type: "Open-source export path",
    body: "Final cleanup and GLB export for Three.js. Use glTF-Blender-IO when debugging export issues.",
    href: "https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html",
    col: "var(--purple)",
  },
];

const repos = [
  { name: "glTF-Blender-IO", href: "https://github.com/KhronosGroup/glTF-Blender-IO" },
  { name: "three.js", href: "https://github.com/mrdoob/three.js" },
];

export default function MotionLabPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <section className="motion-lab-hero">
          <div className="page-header">
            <div className="eyebrow">Motion lab</div>
            <h1 className="page-title mt-3">Real demos first. 3D later.</h1>
            <p className="page-copy mt-2">
              FitOS should teach movement with real exercise footage. Add MP4/GIF demos first, then use rigged GLB only when you want a 3D athlete.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="badge"><BadgeCheck size={12} /> No Supabase needed</span>
              <span className="badge"><Footprints size={12} /> Real gait target</span>
              <span className="badge"><Waypoints size={12} /> GLB-ready pipeline</span>
            </div>
          </div>

          <aside className="motion-lab-console">
            <div>
              <span>Primary demo</span>
              <strong>Local MP4/GIF</strong>
            </div>
            <div>
              <span>Folder</span>
              <strong>public/exercise-media</strong>
            </div>
            <div>
              <span>Optional 3D</span>
              <code>NEXT_PUBLIC_TREADMILL_MODEL_URL</code>
            </div>
          </aside>
        </section>

        <Section label="Fastest workflow">
          <div className="motion-flow">
            {pipeline.map((step) => (
              <div key={step.label}>
                <span>{step.label}</span>
                <strong className="display">{step.title}</strong>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section label="Free tools">
          <div className="motion-tool-grid">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <a key={tool.name} href={tool.href} target="_blank" rel="noreferrer" className="motion-tool-card" style={{ "--tool-col": tool.col } as CSSProperties}>
                  <Icon size={18} />
                  <span>{tool.type}</span>
                  <strong className="display">{tool.name}</strong>
                  <p>{tool.body}</p>
                </a>
              );
            })}
          </div>
        </Section>

        <Section label="Open-source repos">
          <div className="motion-repo-strip">
            {repos.map((repo) => (
              <a key={repo.name} href={repo.href} target="_blank" rel="noreferrer">
                {repo.name} <ArrowRight size={14} />
              </a>
            ))}
            <Link href="/exercises/treadmill_incline_steady">
              Back to treadmill scene <ArrowRight size={14} />
            </Link>
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
