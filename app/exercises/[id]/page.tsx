"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { notFound, useParams } from "next/navigation";
import { ArrowLeft, Check, Dumbbell, Flame, Gauge, Home, Repeat2, Timer, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ExerciseDemoPlayer } from "@/components/ExerciseDemoPlayer";
import { Section } from "@/components/Section";
import { useExercises } from "@/lib/data";
import type { Exercise } from "@/types/fitos";

const TreadmillModelScene = dynamic(
  () => import("@/components/TreadmillModelScene").then((module) => module.TreadmillModelScene),
  {
    ssr: false,
    loading: () => <div className="scene-loading">Preparing form guide...</div>,
  },
);

export default function ExerciseDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: exercises = [], isLoading } = useExercises();
  const exercise = exercises.find((item) => item.id === params.id);
  const homeBackups = exercise
    ? exercises.filter(
        (item) =>
          item.mode === "home" &&
          item.session_type === exercise.session_type &&
          item.home_replaces?.toLowerCase() === exercise.name.toLowerCase(),
      )
    : [];
  const gymVersions = exercise?.home_replaces
    ? exercises.filter(
        (item) =>
          item.mode === "gym" &&
          item.session_type === exercise.session_type &&
          item.name.toLowerCase() === exercise.home_replaces?.toLowerCase(),
      )
    : [];

  if (!isLoading && !exercise) notFound();

  return (
    <AppShell>
      <div className="space-y-7">
        <Link href="/exercises" className="back-link">
          <ArrowLeft size={15} /> Exercise library
        </Link>
        {!exercise ? <div className="terminal-card p-4">Loading exercise...</div> : null}
        {exercise ? (
          <>
            <header className="exercise-detail-header">
              <div className="eyebrow">{exercise.session_type?.replaceAll("_", " ")}</div>
              <h1 className="page-title mt-3">{exercise.name}</h1>
              <p className="page-copy mt-2">{exercise.target_muscle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="badge" style={{ borderColor: exercise.mode === "home" ? "var(--pink)" : "var(--green)" }}>
                  {exercise.mode === "home" ? <Home size={12} /> : <Dumbbell size={12} />} {exercise.mode}
                </span>
                <span className="badge"><Timer size={12} /> {exercise.sets ?? 1} x {exercise.reps ?? "session"}</span>
              </div>
            </header>

            <ExerciseVisual exercise={exercise} />

            <ExerciseInstructionStrip exercise={exercise} isTreadmill={getPattern(exercise).kind === "treadmill"} />

            <div className="detail-info-grid">
              <Section label="Recommended setup">
                <div className="terminal-card detail-info-card">
                  <div><span>Gym</span><strong>{exercise.gym_weight ?? "Bodyweight"}</strong></div>
                  <div><span>Home</span><strong>{exercise.home_weight ?? (homeBackups.length ? "Use the backup below" : "Same movement")}</strong></div>
                  {exercise.home_replaces ? <div><span>Replaces</span><strong>{exercise.home_replaces}</strong></div> : null}
                </div>
              </Section>

              <Section label="Form cues">
                <ol className="terminal-card cue-list-full">
                  {(exercise.posture_cues ?? []).map((cue) => (
                    <li key={cue}>{cue}</li>
                  ))}
                </ol>
              </Section>
            </div>

            {homeBackups.length > 0 ? (
              <Section label="Missed the gym? Use this at home">
                <div className="detail-related-grid">
                  {homeBackups.map((item) => (
                    <RelatedExercise key={item.id} exercise={item} />
                  ))}
                </div>
              </Section>
            ) : null}

            {gymVersions.length > 0 ? (
              <Section label="Gym version">
                <div className="detail-related-grid">
                  {gymVersions.map((item) => (
                    <RelatedExercise key={item.id} exercise={item} />
                  ))}
                </div>
              </Section>
            ) : null}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}

function ExerciseInstructionStrip({ exercise, isTreadmill }: { exercise: Exercise; isTreadmill: boolean }) {
  const setup = getMachineReadout(exercise);
  const steps = isTreadmill
    ? [
        { label: "Set", value: `${setup.incline ?? "8-10%"} incline · ${setup.speed ?? "5-6 km/h"}` },
        { label: "Posture", value: "Tall chest, relaxed shoulders" },
        { label: "Effort", value: "Slightly breathless, never rushed" },
      ]
    : [
        { label: "Watch", value: "Review one clean loop first" },
        { label: "Setup", value: exercise.mode === "home" ? exercise.home_weight ?? "Bodyweight" : exercise.gym_weight ?? "Bodyweight" },
        { label: "Perform", value: `${exercise.sets ?? 1} x ${exercise.reps ?? "session"}` },
      ];

  return (
    <div className="animation-upgrade-strip">
      <div>
        <div className="eyebrow">How to use this demo</div>
        <h2 className="display">{isTreadmill ? "Set the machine first." : "Watch, then move."}</h2>
      </div>
      <p>
        {isTreadmill
          ? "Dial in the treadmill before starting. The goal is a steady walk with upright posture, not a sprint."
          : "Use the demo to understand rhythm and range. Keep the movement controlled and stop the set when form breaks."}
      </p>
      <div className="motion-pipeline">
        {steps.map((step, index) => (
          <span key={step.label}><strong>0{index + 1}</strong>{step.label}<small>{step.value}</small></span>
        ))}
      </div>
    </div>
  );
}

function ExerciseVisual({ exercise }: { exercise: Exercise }) {
  const pattern = getPattern(exercise);
  const machine = getMachineReadout(exercise);
  const isTreadmill = pattern.kind === "treadmill";
  const cues = (exercise.posture_cues ?? []).slice(0, 3);

  return (
    <div className="exercise-demo-shell">
      <div className="exercise-demo-grid">
        <div className="exercise-visual-stage">
          <div className="visual-stage-head">
            <div>
              <div className="eyebrow">Exercise demo</div>
              <strong>{isTreadmill ? "Treadmill walk" : pattern.label}</strong>
            </div>
            <span className="badge">{exercise.media_type ?? "video"}</span>
          </div>
          <div className="visual-stage-body">
            <ExerciseDemoPlayer exercise={exercise} isTreadmill={isTreadmill} speed={machine.speed} incline={machine.incline} />
          </div>
        </div>
        <aside className="coaching-panel">
          <div>
            <div className="eyebrow">{isTreadmill ? "Machine setup" : "Coaching notes"}</div>
            <h2 className="display mt-4 text-4xl">{isTreadmill ? "Walk tall. Keep it steady." : "Controlled reps. Clean form."}</h2>
            <p className="mt-2 text-[var(--tx)]">
              {isTreadmill
                ? "Set the incline and speed before you start. Keep posture upright and use the rails only for balance."
                : "Use the demo to match tempo, range, and posture before you start the working sets."}
            </p>
          </div>
          <div className="readout-grid">
            <Readout icon={<Timer size={15} />} label="Duration" value={`${exercise.sets ?? 1} x ${exercise.reps ?? "session"}`} />
            {machine.speed ? <Readout icon={<Gauge size={15} />} label="Speed" value={machine.speed} /> : null}
            {machine.incline ? <Readout icon={<TrendingUp size={15} />} label="Incline" value={machine.incline} /> : null}
            <Readout icon={<Flame size={15} />} label="Focus" value={exercise.target_muscle ?? "Cardio"} />
          </div>
          {isTreadmill ? (
            <div className="treadmill-prescription">
              <div>
                <span>Machine target</span>
                <strong>Incline {machine.incline ?? "8-10%"} · Speed {machine.speed ?? "5-6 km/h"}</strong>
              </div>
              <div>
                <span>Body cue</span>
                <strong>Tall chest, short steps, light rail touch only</strong>
              </div>
            </div>
          ) : null}
          <ul className="coaching-list">
            {cues.map((cue) => (
              <li key={cue}><Check size={14} /> <span>{cue}</span></li>
            ))}
          </ul>
          {isTreadmill ? <p className="coaching-note">Start at the lower end. Increase incline only when posture stays upright and relaxed.</p> : null}
        </aside>
      </div>
      {isTreadmill ? (
        <div className="treadmill-context-card">
          <div>
            <div className="eyebrow">Treadmill context</div>
            <h3 className="display">Speed, incline, belt direction.</h3>
          </div>
          <TreadmillModelScene modelUrl={process.env.NEXT_PUBLIC_TREADMILL_MODEL_URL} speed={machine.speed ?? "5-6"} incline={machine.incline ?? "8-10"} />
        </div>
      ) : null}
    </div>
  );
}

function Readout({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="readout">
      <span>{icon} {label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function RelatedExercise({ exercise }: { exercise: Exercise }) {
  return (
    <Link href={`/exercises/${exercise.id}`} className="related-exercise">
      <div className="flex items-center justify-between gap-3">
        <span className="badge">{exercise.mode}</span>
        <Repeat2 size={15} />
      </div>
      <h3 className="display mt-4 text-3xl">{exercise.name}</h3>
      <p className="mt-2 text-[var(--tx)]">{exercise.sets} x {exercise.reps}</p>
      {exercise.home_replaces ? <small>Replaces {exercise.home_replaces}</small> : null}
    </Link>
  );
}

function getPattern(exercise: Exercise): { kind: string; label: string } {
  const text = `${exercise.name} ${exercise.target_muscle ?? ""}`.toLowerCase();
  if (text.includes("treadmill") || text.includes("incline walk")) return { kind: "treadmill", label: "Incline walk" };
  if (text.includes("stair") || text.includes("step") || text.includes("lunge")) return { kind: "stair", label: "Step drive" };
  if (text.includes("cycle") || text.includes("bike") || text.includes("elliptical")) return { kind: "bike", label: "Steady cadence" };
  return { kind: "interval", label: "Interval circuit" };
}

function getMachineReadout(exercise: Exercise): { speed: string | null; incline: string | null } {
  const load = `${exercise.gym_weight ?? ""} ${exercise.home_weight ?? ""}`;
  const speed = load.match(/speed\s*:?\s*([0-9]+(?:\.[0-9]+)?(?:\s*[-–]\s*[0-9]+(?:\.[0-9]+)?)?)/i)?.[1]?.replace(/\s/g, "") ?? null;
  const incline = load.match(/incline\s*:?\s*([0-9]+(?:\.[0-9]+)?(?:\s*[-–]\s*[0-9]+(?:\.[0-9]+)?)?)/i)?.[1]?.replace(/\s/g, "") ?? null;
  const isTreadmill = getPattern(exercise).kind === "treadmill";

  return {
    speed: speed ? `${speed} km/h` : isTreadmill ? "5-6 km/h" : null,
    incline: incline ? `${incline}%` : isTreadmill ? "8-10%" : null,
  };
}
