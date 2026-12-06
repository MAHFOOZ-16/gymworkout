"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Dumbbell, Home, Repeat2, Timer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";
import { WeekCircuit } from "@/components/WeekCircuit";
import { useExercises } from "@/lib/data";
import { useFitStore } from "@/store/useFitStore";
import type { WorkoutMode, WorkoutType } from "@/types/fitos";

const filters: Array<{ label: string; value: "all" | WorkoutType }> = [
  { label: "All", value: "all" },
  { label: "Lower Cardio", value: "lower_cardio" },
  { label: "Full HIIT", value: "full_hiit" },
  { label: "Steady Core", value: "steady_core" },
];

export default function ExercisesPage() {
  const { data: exercises = [], isLoading, error } = useExercises();
  const [filter, setFilter] = useState<"all" | WorkoutType>("all");
  const { mode, setMode } = useFitStore();
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("session");
    if (param === "lower_cardio" || param === "full_hiit" || param === "steady_core") {
      setFilter(param);
    }
  }, []);
  const visible = useMemo(
    () => exercises.filter((exercise) => (filter === "all" || exercise.session_type === filter) && (exercise.mode === mode || exercise.mode === "both")),
    [exercises, filter, mode],
  );
  const homeBackups = exercises.filter((exercise) => exercise.mode === "home" && exercise.home_replaces).length;
  const machineCount = exercises.filter((exercise) => exercise.mode === "gym").length;
  const activeSessionLabel = filter === "all" ? "All sessions" : filters.find((item) => item.value === filter)?.label ?? "Cardio session";

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="library-hero">
          <div className="page-header">
            <div className="eyebrow">Movement library</div>
            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h1 className="page-title mt-3">Clean demos. Clear setup.</h1>
                <p className="page-copy mt-2">
                  Browse the three-day cardio plan with real demo media, machine settings, home backups, and form notes.
                </p>
              </div>
              <div className="library-stats">
                <span><strong>{visible.length}</strong> visible</span>
                <span><strong>{machineCount}</strong> gym</span>
                <span><strong>{homeBackups}</strong> backups</span>
              </div>
            </div>
          </div>
          <aside className="library-spectrum">
            <div>
              <span>Viewing</span>
              <strong className="display">{activeSessionLabel}</strong>
            </div>
            <div>
              <span>Mode</span>
              <strong>{mode === "gym" ? "Gym equipment" : "Home version"}</strong>
            </div>
          </aside>
        </div>

        <Section label="Weekly plan">
          <WeekCircuit activeType={filter === "all" ? undefined : filter} />
        </Section>

        <Section label="Browse exercises">
          <div className="filter-console">
            {filters.map((item) => (
              <button
                key={item.value}
                className={`filter-chip ${filter === item.value ? "is-active" : ""}`}
                onClick={() => setFilter(item.value)}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mode-console mt-3">
            {(["gym", "home"] as WorkoutMode[]).map((item) => (
              <button
                key={item}
                onClick={() => setMode(item)}
                className={`mode-option ${mode === item ? "is-active" : ""}`}
                style={{ "--mode-col": item === "gym" ? "var(--green)" : "var(--pink)" } as CSSProperties}
                type="button"
              >
                <span>{item}</span>
                <strong>{item === "gym" ? "Gym equipment" : "Home backup"}</strong>
              </button>
            ))}
          </div>
        </Section>

        {isLoading ? <div className="terminal-card p-4">Loading exercises...</div> : null}
        {error ? <div className="terminal-card terminal-card-danger p-4 text-[var(--pink)]">Exercise library failed to load.</div> : null}

        <div className="movement-grid">
          {visible.map((exercise, index) => {
            const movementCol = exercise.mode === "home" ? "var(--pink)" : index % 3 === 0 ? "var(--green)" : index % 3 === 1 ? "var(--cyan)" : "var(--purple)";
            const load = mode === "home" ? exercise.home_weight || exercise.gym_weight : exercise.gym_weight || exercise.home_weight;
            return (
              <Link
                key={exercise.id}
                href={`/exercises/${exercise.id}`}
                className="movement-card"
                style={{ "--movement-col": movementCol } as CSSProperties}
              >
                <span className="movement-index">{String(index + 1).padStart(2, "0")}</span>
                <div className="flex items-start justify-between gap-3">
                  <span className="movement-type">{exercise.session_type}</span>
                  <span className="movement-mode" style={{ borderColor: exercise.mode === "home" ? "var(--pink)" : "var(--green)" }}>
                    {exercise.mode === "home" ? <Home size={12} /> : <Dumbbell size={12} />}
                    {exercise.mode}
                  </span>
                </div>
                <div className="display movement-name">{exercise.name}</div>
                <div className="movement-muscle">{exercise.target_muscle}</div>
                <div className="movement-card-readouts">
                  <span><strong>{exercise.sets ?? 1}x</strong> sets</span>
                  <span><strong>{exercise.reps ?? "session"}</strong> work</span>
                  <span><strong>{getTrainingSurfaceLabel(load)}</strong> setup</span>
                </div>
                <div className="movement-load">
                  <Timer size={14} />
                  {load}
                </div>
                {exercise.home_replaces ? <div className="movement-replace">replaces {exercise.home_replaces}</div> : null}
                <div className="movement-card-action">
                  {exercise.home_replaces ? <Repeat2 size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                  <span>View demo</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

function getTrainingSurfaceLabel(load: string | null) {
  const source = load?.toLowerCase() ?? "";
  if (source.includes("stair")) return "stairs";
  if (source.includes("bike") || source.includes("cycling")) return "bike";
  if (source.includes("rope")) return "ropes";
  if (source.includes("incline") || source.includes("treadmill")) return "incline";
  if (source.includes("bodyweight")) return "body";
  return "machine";
}
